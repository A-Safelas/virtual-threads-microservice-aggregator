# Microservice Aggregator: Java 21 Virtual Threads Evaluation

This repository contains the source code for my Master's Thesis, which empirically evaluates the architectural shift introduced by **Java 21’s Project Loom**. 
The system is a full-stack Microservice Search Aggregator designed to compare the performance, throughput, and latency of the legacy Platform Thread 
architecture (1:1 Model) against the modern Structured Concurrency paradigm utilizing Virtual Threads (M:N Model).

Backend: Java 21, Spring Boot 3, Spring Web
Frontend: React.js, Axios, Recharts (for real-time telemetry)
Benchmarking: Java Microbenchmark Harness (JMH)

How to Run

Backend(JDK 21 needed):
	cd backend
	./mvnw spring-boot:run

Frontend:
	npm install
	npm run dev	