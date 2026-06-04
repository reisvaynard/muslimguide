import { ArchitectCodeFile } from "../types";

export const flutterCleanArchCode: ArchitectCodeFile[] = [
  {
    path: "pubspec.yaml",
    category: "core",
    description: "File konfigurasi paket Flutter yang memuat dependensi utama seperti Cloud Firestore, Firebase Auth, flutter_bloc, dartz, dan geolocator.",
    language: "yaml",
    content: `name: muslim_guide_clean_architecture
description: Aplikasi Muslim Guide kelas dunia dengan Clean Architecture.
version: 1.0.0+1

environment:
  sdk: ">=3.0.0 <4.0.0"

dependencies:
  flutter:
    sdk: flutter
  
  # State Management & DI
  flutter_bloc: ^8.1.3
  get_it: ^7.6.0
  
  # Firebase & Database
  firebase_core: ^2.24.0
  firebase_auth: ^4.15.0
  cloud_firestore: ^4.13.0
  
  # Functional Programming (Either)
  dartz: ^0.10.1
  
  # Utility & Geolocation
  geolocator: ^10.1.0
  http: ^1.1.0
  shared_preferences: ^2.2.2
  audioplayers: ^5.2.1
  intl: ^0.18.1
  
dev_dependencies:
  flutter_test:
    sdk: flutter
  mocktail: ^1.0.0`
  },
  {
    path: "lib/features/quran/domain/entities/surah.dart",
    category: "domain",
    description: "Entitas Domain representasi Surah dalam Al-Quran. Bebas dari ketergantungan framework/externals.",
    language: "dart",
    content: `import 'package:equatable/equatable.dart';

class Surah extends Equatable {
  final int number;
  final String name;
  final String englishName;
  final String englishNameTranslation;
  final int numberOfVerses;
  final String revelationType;
  final List<Verse> verses;

  const Surah({
    required this.number,
    required this.name,
    required this.englishName,
    required this.englishNameTranslation,
    required this.numberOfVerses,
    required this.revelationType,
    required this.verses,
  });

  @override
  List<Object?> get props => [number, name, englishName, verses];
}

class Verse extends Equatable {
  final int number;
  final String text;
  final String transliteration;
  final String translation;

  const Verse({
    required this.number,
    required this.text,
    required this.transliteration,
    required this.translation,
  });

  @override
  List<Object?> get props => [number, text];
}`
  },
  {
    path: "lib/features/quran/domain/repositories/quran_repository.dart",
    category: "domain",
    description: "Kontrak antarmuka repositori Al-Quran yang mendefinisikan kasus penggunaan data.",
    language: "dart",
    content: `import 'package:dartz/dartz.dart';
import '../../../../core/error/failures.dart';
import '../entities/surah.dart';

abstract class QuranRepository {
  Future<Either<Failure, List<Surah>>> getSurahs();
  Future<Either<Failure, Surah>> getSurahDetail(int surahNumber);
  Future<Either<Failure, void>> saveTadarusProgress(int surahNumber, int verseNumber);
  Future<Either<Failure, Map<String, int>>> getTadarusProgress();
}`
  },
  {
    path: "lib/features/quran/domain/usecases/get_surah_detail.dart",
    category: "domain",
    description: "Use Case interaksi bisnis Al-Quran untuk mengambil rincian per Surah lengkap dengan ayatnya.",
    language: "dart",
    content: `import 'package:dartz/dartz.dart';
import '../../../../core/usecase/usecase.dart';
import '../../../../core/error/failures.dart';
import '../entities/surah.dart';
import '../repositories/quran_repository.dart';

class GetSurahDetail implements UseCase<Surah, int> {
  final QuranRepository repository;

  GetSurahDetail(this.repository);

  @override
  Future<Either<Failure, Surah>> call(int surahNumber) async {
    return await repository.getSurahDetail(surahNumber);
  }
}`
  },
  {
    path: "lib/features/quran/data/models/surah_model.dart",
    category: "data",
    description: "Data Model Al-Quran memperluas domain Entity untuk mendukung parser serialization dari JSON (API) dan Firestore data format.",
    language: "dart",
    content: `import '../../domain/entities/surah.dart';

class SurahModel extends Surah {
  const SurahModel({
    required super.number,
    required super.name,
    required super.englishName,
    required super.englishNameTranslation,
    required super.numberOfVerses,
    required super.revelationType,
    required List<VerseModel> super.verses,
  });

  factory SurahModel.fromJson(Map<String, dynamic> json) {
    var list = json['verses'] as List? ?? [];
    List<VerseModel> verseModels = list.map((i) => VerseModel.fromJson(i)).toList();

    return SurahModel(
      number: json['number'] as int,
      name: json['name'] as String,
      englishName: json['englishName'] as String,
      englishNameTranslation: json['englishNameTranslation'] as String,
      numberOfVerses: json['numberOfVerses'] as int,
      revelationType: json['revelationType'] as String,
      verses: verseModels,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'number': number,
      'name': name,
      'englishName': englishName,
      'englishNameTranslation': englishNameTranslation,
      'numberOfVerses': numberOfVerses,
      'revelationType': revelationType,
      'verses': verses.map((v) => (v as VerseModel).toJson()).toList(),
    };
  }
}

class VerseModel extends Verse {
  const VerseModel({
    required super.number,
    required super.text,
    required super.transliteration,
    required super.translation,
  });

  factory VerseModel.fromJson(Map<String, dynamic> json) {
    return VerseModel(
      number: json['number'] as int,
      text: json['text'] as String,
      transliteration: json['transliteration'] as String,
      translation: json['translation'] as String,
    );
  }

  Map<String, dynamic> toJson() {
    return {
      'number': number,
      'text': text,
      'transliteration': transliteration,
      'translation': translation,
    };
  }
}`
  },
  {
    path: "lib/features/quran/data/repositories/quran_repository_impl.dart",
    category: "data",
    description: "Implementasi QuranRepository mandiri yang cerdas, mensinkronkan kemajuan Tadarus lokal ke Cloud Firestore untuk integrasi cloud murni.",
    language: "dart",
    content: `import 'package:cloud_firestore/cloud_firestore.dart';
import 'package:firebase_auth/firebase_auth.dart';
import 'package:dartz/dartz.dart';
import '../../../../core/error/failures.dart';
import '../../../../core/network/network_info.dart';
import '../../domain/entities/surah.dart';
import '../../domain/repositories/quran_repository.dart';
import '../datasources/quran_remote_data_source.dart';
import '../datasources/quran_local_data_source.dart';

class QuranRepositoryImpl implements QuranRepository {
  final QuranRemoteDataSource remoteDataSource;
  final QuranLocalDataSource localDataSource;
  final NetworkInfo networkInfo;
  final FirebaseFirestore firestore;
  final FirebaseAuth auth;

  QuranRepositoryImpl({
    required this.remoteDataSource,
    required this.localDataSource,
    required this.networkInfo,
    required this.firestore,
    required this.auth,
  });

  @override
  Future<Either<Failure, List<Surah>>> getSurahs() async {
    try {
      final localSurahs = await localDataSource.getCachedSurahs();
      if (localSurahs.isNotEmpty) {
        return Right(localSurahs);
      }
      if (await networkInfo.isConnected) {
        final remoteSurahs = await remoteDataSource.getSurahs();
        await localDataSource.cacheSurahs(remoteSurahs);
        return Right(remoteSurahs);
      } else {
        return Left(CacheFailure("Internet terputus & tidak ada cache"));
      }
    } catch (e) {
      return Left(ServerFailure(e.toString()));
    }
  }

  @override
  Future<Either<Failure, Surah>> getSurahDetail(int surahNumber) async {
    try {
      if (await networkInfo.isConnected) {
        final remoteDetail = await remoteDataSource.getSurahDetail(surahNumber);
        return Right(remoteDetail);
      } else {
        final localSurah = await localDataSource.getCachedSurah(surahNumber);
        return Right(localSurah);
      }
    } catch (e) {
      return Left(ServerFailure(e.toString()));
    }
  }

  @override
  Future<Either<Failure, void>> saveTadarusProgress(int surahNumber, int verseNumber) async {
    try {
      // 1. Simpan di Local cache untuk akses super cepat offline
      await localDataSource.saveLastRead(surahNumber, verseNumber);

      // 2. Jika user Login, Sync secara instan ke Cloud Firestore
      final user = auth.currentUser;
      if (user != null) {
        await firestore.collection('users').doc(user.uid).set({
          'lastReadSurah': surahNumber,
          'lastReadVerse': verseNumber,
          'lastSyncTime': FieldValue.serverTimestamp(),
        }, SetOptions(merge: true));

        // Catat di log tadarus harian untuk statistik
        final today = DateTime.now().toIso8601String().substring(0, 10);
        await firestore
            .collection('users')
            .doc(user.uid)
            .collection('tadarus_logs')
            .doc(today)
            .set({
              'surahNumber': surahNumber,
              'verseNumber': verseNumber,
              'versesCount': FieldValue.increment(1),
              'timestamp': FieldValue.serverTimestamp(),
            }, SetOptions(merge: true));
      }
      return const Right(null);
    } catch (e) {
      return Left(FirebaseFailure(e.toString()));
    }
  }

  @override
  Future<Either<Failure, Map<String, int>>> getTadarusProgress() async {
    try {
      final user = auth.currentUser;
      if (user != null && await networkInfo.isConnected) {
        // Ambil data Cloud terbaru dari Firestore untuk sinkronisasi multi-device
        final doc = await firestore.collection('users').doc(user.uid).get();
        if (doc.exists && doc.data() != null) {
          final data = doc.data()!;
          final surah = data['lastReadSurah'] as int? ?? 1;
          final verse = data['lastReadVerse'] as int? ?? 1;
          await localDataSource.saveLastRead(surah, verse);
          return Right({'surah': surah, 'verse': verse});
        }
      }
      // Fallback ke cache lokal
      return Right(await localDataSource.getLastRead());
    } catch (e) {
      return Left(CacheFailure(e.toString()));
    }
  }
}`
  },
  {
    path: "lib/features/quran/presentation/bloc/quran_bloc.dart",
    category: "presentation",
    description: "BLoC State Management untuk Al-Quran. Mengatur state loading, success, bookmarking, dan audio suara melantun.",
    language: "dart",
    content: `import 'package:flutter_bloc/flutter_bloc.dart';
import 'package:equatable/equatable.dart';
import '../../domain/entities/surah.dart';
import '../../domain/usecases/get_surah_detail.dart';
import '../../domain/repositories/quran_repository.dart';

// EVENTS
abstract class QuranEvent extends Equatable {
  const QuranEvent();
  @override
  List<Object?> get props => [];
}

class LoadQuranEvent extends QuranEvent {}

class LoadSurahDetailEvent extends QuranEvent {
  final int surahNumber;
  const LoadSurahDetailEvent(this.surahNumber);
  @override
  List<Object?> get props => [surahNumber];
}

class UpdateTadarusProgressEvent extends QuranEvent {
  final int surahNumber;
  final int verseNumber;
  const UpdateTadarusProgressEvent(this.surahNumber, this.verseNumber);
}

// STATES
abstract class QuranState extends Equatable {
  const QuranState();
  @override
  List<Object?> get props => [];
}

class QuranInitial extends QuranState {}
class QuranLoading extends QuranState {}
class QuranLoaded extends QuranState {
  final List<Surah> surahs;
  final Map<String, int> lastRead;
  const QuranLoaded({required this.surahs, required this.lastRead});
}
class SurahDetailLoaded extends QuranState {
  final Surah surah;
  const SurahDetailLoaded(this.surah);
}
class QuranError extends QuranState {
  final String message;
  const QuranError(this.message);
}

// BLOC IMPLEMENTATION
class QuranBloc extends Bloc<QuranEvent, QuranState> {
  final QuranRepository repository;
  final GetSurahDetail getSurahDetail;

  QuranBloc({
    required this.repository,
    required this.getSurahDetail,
  }) : super(QuranInitial()) {
    on<LoadQuranEvent>((event, emit) async {
      emit(QuranLoading());
      final surahsResult = await repository.getSurahs();
      final progressResult = await repository.getTadarusProgress();

      surahsResult.fold(
        (failure) => emit(QuranError(failure.message)),
        (surahs) {
          progressResult.fold(
            (fail) => emit(QuranLoaded(surahs: surahs, lastRead: const {'surah': 1, 'verse': 1})),
            (progress) => emit(QuranLoaded(surahs: surahs, lastRead: progress)),
          );
        },
      );
    });

    on<LoadSurahDetailEvent>((event, emit) async {
      emit(QuranLoading());
      final result = await getSurahDetail(event.surahNumber);
      result.fold(
        (failure) => emit(QuranError(failure.message)),
        (surah) => emit(SurahDetailLoaded(surah)),
      );
    });

    on<UpdateTadarusProgressEvent>((event, emit) async {
      await repository.saveTadarusProgress(event.surahNumber, event.verseNumber);
      // Refresh Quran state setelah bookmark tersimpan
      add(LoadQuranEvent());
    });
  }
}`
  },
  {
    path: "lib/features/quran/presentation/pages/quran_page.dart",
    category: "presentation",
    description: "Widget halaman Al-Quran Flutter. Menampilkan daftar surah secara bersih, mewah dengan aksen emas pudar, transisi lembut, dan responsif.",
    language: "dart",
    content: `import 'package:flutter/material.dart';
import 'package:flutter_bloc/flutter_bloc.dart';
import '../bloc/quran_bloc.dart';
import 'surah_detail_page.dart';

class QuranPage extends StatelessWidget {
  const QuranPage({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Theme.of(context).colorScheme.background,
      appBar: AppBar(
        title: const Text('Al-Qur’an Al-Karim', style: TextStyle(fontWeight: FontWeight.bold)),
        elevation: 0,
        backgroundColor: Colors.transparent,
      ),
      body: BlocBuilder<QuranBloc, QuranState>(
        builder: (context, state) {
          if (state is QuranLoading) {
            return const Center(child: CircularProgressIndicator());
          } else if (state is QuranLoaded) {
            return Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                _buildLastReadHero(context, state.lastRead),
                const Padding(
                  padding: EdgeInsets.symmetric(horizontal: 16.0, vertical: 8.0),
                  child: Text('Daftar Surah', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                ),
                Expanded(
                  child: ListView.builder(
                    itemCount: state.surahs.length,
                    itemBuilder: (context, index) {
                      final surah = state.surahs[index];
                      return ListTile(
                        leading: CircleAvatar(
                          backgroundColor: Theme.of(context).colorScheme.primaryContainer,
                          child: Text('\${surah.number}', style: TextStyle(color: Theme.of(context).colorScheme.onPrimaryContainer)),
                        ),
                        title: Text(surah.englishName, style: const TextStyle(fontWeight: FontWeight.w600)),
                        subtitle: Text('\${surah.revelationType} • \${surah.numberOfVerses} Ayat'),
                        trailing: Text(surah.name, style: const TextStyle(fontSize: 20, fontFamily: 'Amiri', color: Colors.emerald)),
                        onTap: () {
                          Navigator.push(
                            context,
                            MaterialPageRoute(
                              builder: (_) => SurahDetailPage(surahNumber: surah.number),
                            ),
                          );
                        },
                      );
                    },
                  ),
                ),
              ],
            );
          } else if (state is QuranError) {
            return Center(child: Text(state.message));
          }
          return const SizedBox();
        },
      ),
    );
  }

  Widget _buildLastReadHero(BuildContext context, Map<String, int> lastRead) {
    return Container(
      margin: const EdgeInsets.all(16),
      padding: const EdgeInsets.all(20),
      decoration: BoxDecoration(
        gradient: const LinearGradient(colors: [Color(0xFF0D9488), Color(0xFF0F766E)]),
        borderRadius: BorderRadius.circular(16),
        boxShadow: [BoxShadow(color: Colors.teal.withOpacity(0.3), blurRadius: 10, offset: const Offset(0, 5))],
      ),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Row(
                children: [
                  Icon(Icons.bookmark_added, color: Colors.white, size: 18),
                  SizedBox(width: 8),
                  Text('Terakhir Dibaca', style: TextStyle(color: Colors.white70, fontSize: 13)),
                ],
              ),
              const SizedBox(height: 12),
              Text('Surah Al-Imran', style: const TextStyle(color: Colors.white, fontSize: 18, fontWeight: FontWeight.bold)),
              Text('Ayat \${lastRead['verse'] ?? 1}', style: const TextStyle(color: Colors.white70)),
            ],
          ),
          ElevatedButton(
            style: ElevatedButton.styleFrom(
              backgroundColor: Colors.white24,
              elevation: 0,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
            ),
            onPressed: () {},
            child: const Text('Lanjutkan', style: TextStyle(color: Colors.white)),
          ),
        ],
      ),
    );
  }
}`
  },
  {
    path: "lib/features/prayer_times/data/datasources/prayer_local_notification.dart",
    category: "data",
    description: "Sistem penjadwalan notifikasi adzan otomatis menggunakan geolocation yang akurat dan audio terintegrasi.",
    language: "dart",
    content: `import 'package:flutter_local_notifications/flutter_local_notifications.dart';
import 'package:timezone/timezone.dart' as tz;
import 'package:audioplayers/audioplayers.dart';

class PrayerLocalNotification {
  final FlutterLocalNotificationsPlugin flutterLocalNotificationsPlugin = FlutterLocalNotificationsPlugin();
  final audioPlayer = AudioPlayer();

  Future<void> initNotification() async {
    const AndroidInitializationSettings initializationSettingsAndroid = AndroidInitializationSettings('@mipmap/ic_launcher');
    const DarwinInitializationSettings initializationSettingsIOS = DarwinInitializationSettings();
    
    const InitializationSettings initializationSettings = InitializationSettings(
      android: initializationSettingsAndroid,
      iOS: initializationSettingsIOS,
    );

    await flutterLocalNotificationsPlugin.initialize(initializationSettings);
  }

  Future<void> scheduleAdzanNotification(int id, String title, DateTime scheduledTime) async {
    // Putar file suara audio adzan secara otomatis saat notifikasi dipicu
    await flutterLocalNotificationsPlugin.zonedSchedule(
      id,
      title,
      'Waktunya sholat \${title.toLowerCase()} untuk wilayah Anda. Ayoo dirikan sholat tepat waktu.',
      tz.TZDateTime.from(scheduledTime, tz.local),
      const NotificationDetails(
        android: AndroidNotificationDetails(
          'adzan_channel_id',
          'Notifikasi Adzan',
          channelDescription: 'Saluran notifikasi suara Azan otomatis setiap waktu sholat tiba',
          sound: RawResourceAndroidNotificationSound('azan_ringtone'),
          importance: Importance.max,
          priority: Priority.high,
          playSound: true,
        ),
        iOS: DarwinNotificationDetails(
          sound: 'azan_ringtone.caf',
          presentSound: true,
          presentAlert: true,
        ),
      ),
      uiLocalNotificationDateInterpretation: UILocalNotificationDateInterpretation.absoluteTime,
      androidScheduleMode: AndroidScheduleMode.exactAllowWhileIdle,
    );
  }

  Future<void> playLiveAzanAudio() async {
    try {
      await audioPlayer.play(AssetSource('audio/azan.mp3'));
    } catch (e) {
      print("Eror memutar suara azan: \$e");
    }
  }

  Future<void> stopLiveAzanAudio() async {
    await audioPlayer.stop();
  }
}`
  },
  {
    path: "firestore.rules",
    category: "core",
    description: "Aturan keamanan Firestore (Security Rules) yang membatasi hak akses data. Akses baca tulis dijamin aman dan hanya diizinkan untuk pemilik userId masing-masing.",
    language: "json",
    content: `rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    
    // Keamanan super ketat untuk user data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
      
      // Amankan sub-koleksi progres tadarus dan penanda halaman
      match /tadarus_logs/{logId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
      match /bookmarks/{bookmarkId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
      match /worship_streaks/{streakId} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
    
    // Publik data Al-Quran hanya boleh ditulis oleh Admin, dibaca oleh semua
    match /public_quran/{document=**} {
      allow read: if true;
      allow write: if false; // Hanya diisi lewat admin script
    }
  }
}`
  }
];
