-- MySQL Database Schema for Air Quality Monitoring System

CREATE DATABASE IF NOT EXISTS air_quality_db;
USE air_quality_db;

-- Table to store sensor data
CREATE TABLE IF NOT EXISTS sensor_data (
    id INT AUTO_INCREMENT PRIMARY KEY,
    aqi INT NOT NULL,
    pm25 FLOAT NOT NULL,
    pm10 FLOAT NOT NULL,
    no2 FLOAT NOT NULL,
    so2 FLOAT NOT NULL,
    o3 FLOAT NOT NULL,
    co FLOAT NOT NULL,
    timestamp DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Table to store user feedback
CREATE TABLE IF NOT EXISTS user_feedback (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL,
    feedback TEXT NOT NULL,
    submitted_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
