rootProject.name = "astrid"

pluginManagement {
    repositories {
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositories { mavenCentral() }
    versionCatalogs {
        create("ktorLibs").from("io.ktor:ktor-version-catalog:3.6.3")
    }
}

include(":engine", ":server")
