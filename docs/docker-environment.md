# EasyOrder-Pay Docker Environment

## 1. Application Stack

- HTML for page structure.
- CSS for application styling.
- JavaScript for application functionality.
- Browser localStorage for demonstration data.
- Node.js and c8 for automated testing and coverage.
- Nginx for serving the application.

No database or backend server is required.

## 2. Docker Architecture

The Dockerfile uses two stages.

Stage 1:
- Uses Node.js Alpine.
- Installs development dependencies.
- Runs automated unit tests.
- Generates coverage reports.

Stage 2:
- Uses Nginx Unprivileged Alpine.
- Copies the application files.
- Runs using a non-root user.
- Serves the application on port 8080.

Development dependencies are not included in the final runtime image.

## 3. Docker Compose

Docker Compose builds and starts the EasyOrder-Pay web application.

The application is available at:

http://localhost:8080

No additional application services or database containers are required.

## 4. Security

- The runtime uses an unprivileged Nginx image.
- The application runs as user 101.
- Unnecessary Linux capabilities are dropped.
- Privilege escalation is disabled.

## 5. Testing

Automated tests run during the Docker build process.

The final image contains only the files required to serve the web application.

## 6. Image Scanning

The application image will be scanned using Docker Scout.

Scan results will be recorded as Phase 2 verification evidence.
