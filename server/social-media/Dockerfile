# =========================
# Stage 1: Build ứng dụng bằng Maven
# =========================
FROM maven:3.9.9-eclipse-temurin-17 AS builder

# Tạo thư mục làm việc
WORKDIR /app

# Copy file cấu hình Maven
COPY pom.xml .

# Tải dependencies để cache layer
RUN mvn dependency:go-offline -B

# Copy toàn bộ source code
COPY src ./src

# Build project, tạo file JAR
RUN mvn clean package -DskipTests

# =========================
# Stage 2: Runtime - chạy app bằng JRE nhẹ
# =========================
FROM eclipse-temurin:17-jre-alpine AS runner

# Tạo thư mục làm việc trong container
WORKDIR /app

# Copy file JAR từ stage builder
COPY --from=builder /app/target/*.jar app.jar

# Mở port cho Spring Boot
EXPOSE 8080

# Biến môi trường (tùy chỉnh)
ENV SPRING_PROFILES_ACTIVE=prod \
    TZ=Asia/Ho_Chi_Minh

# Lệnh chạy ứng dụng
ENTRYPOINT ["java", "-jar", "app.jar"]
