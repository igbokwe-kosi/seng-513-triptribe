# seng513-202601-pg-32

# TripTribe Database Setup

## Overview

This document outlines how to set up and run the TripTribe database using Docker and PostgreSQL.

The database schema defines the structure for groups, trips, locations, and voting functionality used in the application.

## Technologies Used

* PostgreSQL
* Docker
* Django ORM

## Setup Instructions

1. Clone the repository:
   git clone https://csgit.ucalgary.ca/meenu.maheru/seng513-202601-pg-32.git
   cd seng513-202601-pg-32

2. Start Docker containers:
   docker compose up

3. Apply migrations:
   docker compose exec backend python manage.py migrate

## Running Schema and Seeding Scripts

If you wish to manually run the database scripts, follow these steps:

1. Open a shell inside the database container:
   docker compose exec db psql -U triptribe -d triptribe

2. Run the schema script:
   \i schema.sql

3. Run the seed script:
   \i seed.sql

These scripts create the database structure and initialize the database for use.

## Database Schema

The schema includes the following main entities:

* Groups: stores group information and leader
* Group Members: many-to-many relationship between users and groups
* Countries: stores country safety information
* Locations: linked to countries with travel details
* Polls: created for trips to vote on decisions
* Votes: user responses to polls

Relationships are enforced using foreign keys to maintain data integrity.

## Seed Data

A seed file is provided to initialize the database structure. This allows the application to run without requiring manual database setup.

## Notes

* The database runs inside a Docker container using PostgreSQL.
* Foreign key constraints ensure relational integrity.
* Indexes are used to improve query performance.
