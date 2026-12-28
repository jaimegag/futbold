FROM eclipse-temurin:21-jdk-alpine AS build
# mvnw needs unzip (busybox provides it here): without it the wrapper fetches the .tar.gz, which fails the pinned .zip sha256.
WORKDIR /app
COPY mvnw ./
COPY .mvn .mvn
# This step downloads Maven from Maven Central on every build, accepted for good (DOC-40): the same build fetches every dependency from Central, so removing this download would not let a deploy survive an outage.
RUN ./mvnw --version
COPY pom.xml .
RUN ./mvnw dependency:go-offline -q
COPY src ./src
RUN ./mvnw package -DskipTests -q

FROM eclipse-temurin:21-jre-alpine AS runtime
# CVE-2026-140044 (HIGH): the base ships busybox, busybox-binsh and ssl_client 1.37.0-r31; Alpine v3.24 publishes 1.37.0-r35 (fixed in 1.37.0-r32).
# CVE-2026-107494 (HIGH): the base ships libcrypto3, libssl3 and openssl 3.5.9-r1; Alpine v3.24 publishes 3.5.10-r0.
# CVE-2026-119373 (HIGH): the base ships sqlite-libs 3.53.4-r0; Alpine v3.24 publishes 3.54.1-r1.
# CVE-2026-119586 (HIGH): needs sqlite-libs 3.54.1-r1, which Alpine v3.24 publishes, so no .trivyignore.yaml entry covers it.
# Drop each package from this line once eclipse-temurin:21-jre-alpine ships it at or above the fixed version.
RUN apk upgrade --no-cache busybox busybox-binsh ssl_client libcrypto3 libssl3 openssl sqlite-libs
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
