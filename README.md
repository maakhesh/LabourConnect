# LabourConnect

AI-powered gig and labour service platform connecting customers with skilled workers through a unified digital platform.

## Overview

LabourConnect aims to simplify the process of finding, requesting, booking, and managing local skilled workers.

The platform is designed around three major applications:

- Customer Web Application
- Worker Mobile Application
- Admin Dashboard

All applications communicate through a shared backend, database, and AI services.

## Core Modules

### Customer Web
- Find and discover skilled workers
- Submit service requests and book services
- Track bookings and provide reviews

### Worker Mobile
- Manage worker profile, skills, and availability
- Receive and manage service requests
- Accept jobs and update job status

### Admin Dashboard
- Manage customers, workers, and services
- Monitor bookings, payments, and platform activity
- View analytics and platform insights

## AI Integration

AI capabilities being developed for LabourConnect include:

- AI-assisted service understanding
- Smart worker matching and recommendations
- AI-based worker skill assessment
- AI assistant for customers
- AI-powered administrative insights

## High-Level System Architecture

```text
Customer Web ──┐
Worker Mobile ──┼──→ Backend ──→ PostgreSQL
Admin Dashboard ┘       │
                        └──→ AI Services
