FROM maven:3-eclipse-temurin-21-alpine AS build
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline -q
COPY src ./src
RUN mvn package -DskipTests -q

FROM eclipse-temurin:21-jre-alpine AS runtime
# CVE-2026-111497 (HIGH): the base ships brotli-libs 1.2.0-r1; Alpine v3.24 publishes 1.2.1-r0.
# Drop this line once eclipse-temurin:21-jre-alpine ships brotli-libs >= 1.2.1-r0.
RUN apk upgrade --no-cache brotli-libs
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
