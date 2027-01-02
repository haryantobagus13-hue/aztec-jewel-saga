plugins { id("com.android.application") }

android {
  namespace = "com.haryanto.aztecgemcrush"
  compileSdk = 36
  defaultConfig {
    applicationId = "com.haryanto.aztecgemcrush"
    minSdk = 24
    targetSdk = 36
    versionCode = 5
    versionName = "1.4"
  }
  // Kunci khusus APK uji coba, supaya update tidak menghapus progres.
  // Untuk rilis Play Store wajib pakai kunci lain yang dirahasiakan.
  signingConfigs {
    getByName("debug") {
      storeFile = rootProject.file("test-only.keystore")
      storePassword = "android"
      keyAlias = "androiddebugkey"
      keyPassword = "android"
    }
  }
  compileOptions {
    sourceCompatibility = JavaVersion.VERSION_17
    targetCompatibility = JavaVersion.VERSION_17
  }
}
