// MongoDB initialization script
db = db.getSiblingDB('newleaf_interiors');

db.createCollection('projects');
db.createCollection('roomtypes');
db.createCollection('projectrooms');
db.createCollection('services');
db.createCollection('media');
db.createCollection('enquiries');
db.createCollection('settings');

print('MongoDB initialization completed for newleaf_interiors database.');

