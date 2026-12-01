# VPS Monitor

> **Fork** of [anejm/VPSmonitor_frontend](https://github.com/anejm/VPSmonitor_frontend), wired to a working backend:
> [LucRoDZ/VPSmonitor_backend](https://github.com/LucRoDZ/VPSmonitor_backend).
>
> Changes in this fork: real data on every page (no more mock alerts/profile), relative `/api` URLs served through
> nginx, server detail page with charts, **Projects** page to start/stop/restart Docker Compose projects and read
> container logs, alert center, configurable thresholds, remote agent install flow, mobile-friendly layout,
> Dockerfile + nginx config. Deploy the full stack with the `docker-compose.yml` of the backend repo.

VPS Monitor is a web application for monitoring and visualizing server performance and system metrics through a simple dashboard.

The project was created as a practical full-stack development project, with the frontend providing a centralized interface for viewing server status, system resources and collected monitoring data.

> **Note:** This repository contains the frontend application. The backend and monitoring agent are maintained separately.

## Features

* Dashboard with an overview of monitored servers
* Server status and availability
* CPU, memory and disk usage
* Network traffic and network statistics
* Historical monitoring data
* Server management
* Responsive web interface
* Visualization of monitoring metrics

## Technologies

* **Angular**
* **TypeScript**
* **HTML**
* **CSS**
* **Git / GitHub**

## Project Structure

The frontend is organized into reusable Angular components and services.

```text
src/
├── app/
│   ├── components/
│   ├── pages/
│   ├── services/
│   └── ...
├── assets/
└── ...
```

## Running the Project

### Prerequisites

* Node.js
* npm
* Angular CLI

### Installation

Clone the repository:

```bash
git clone https://github.com/anejm/VPSmonitor_frontend.git
cd VPSmonitor_frontend
```

Install dependencies:

```bash
npm install
```

### Development server

Start the Angular development server:

```bash
ng serve
```

The application will be available at:

```text
http://localhost:4200
```

## Purpose

The main purpose of the project is to gain practical experience with:

* Angular application development
* REST API integration
* frontend/backend communication
* displaying and visualizing system metrics
* component-based UI development
* working with monitoring data

## Status

The project is currently under development. New monitoring features and improvements to the user interface may be added over time.
