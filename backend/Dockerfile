FROM eclipse-temurin:21-jdk-alpine AS build
WORKDIR /app
COPY mvnw ./
COPY .mvn .mvn
RUN ./mvnw --version
COPY pom.xml .
RUN ./mvnw dependency:go-offline -q
COPY src ./src
RUN ./mvnw package -DskipTests -q

FROM eclipse-temurin:21-jre-alpine AS runtime
# CVE-2026-111497 (HIGH): the base ships brotli-libs 1.2.0-r1; Alpine v3.24 publishes 1.2.1-r0.
# Drop this line once eclipse-temurin:21-jre-alpine ships brotli-libs >= 1.2.1-r0.
RUN apk upgrade --no-cache brotli-libs
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
