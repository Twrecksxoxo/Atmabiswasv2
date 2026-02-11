/**
 * Appwrite Database Setup Script
 * 
 * This script automatically creates the database, collections, and attributes
 * required for the Atmabiswas banking platform.
 * 
 * Before running:
 * 1. Create a project at cloud.appwrite.io
 * 2. Create an API key with all scopes
 * 3. Add NEXT_PUBLIC_APPWRITE_PROJECT and NEXT_APPWRITE_KEY to your .env file
 * 
 * Run with: node scripts/setup-appwrite.js
 */

const { Client, Databases, Permission, Role } = require('node-appwrite');
const path = require('path');

// Load environment variables from .env
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const ENDPOINT = process.env.NEXT_PUBLIC_APPWRITE_ENDPOINT || 'https://cloud.appwrite.io/v1';
const PROJECT_ID = process.env.NEXT_PUBLIC_APPWRITE_PROJECT;
const API_KEY = process.env.NEXT_APPWRITE_KEY;

if (!PROJECT_ID || !API_KEY) {
  console.error('❌ Missing required environment variables!');
  console.error('');
  console.error('Please add these to your .env file:');
  console.error('  NEXT_PUBLIC_APPWRITE_PROJECT=<your-project-id>');
  console.error('  NEXT_APPWRITE_KEY=<your-api-key>');
  console.error('');
  console.error('To get these:');
  console.error('1. Go to cloud.appwrite.io and create a project');
  console.error('2. Copy the Project ID from Settings');
  console.error('3. Create an API Key (Overview → API Keys) with all scopes');
  process.exit(1);
}

// Initialize Appwrite client
const client = new Client()
  .setEndpoint(ENDPOINT)
  .setProject(PROJECT_ID)
  .setKey(API_KEY);

const databases = new Databases(client);

// Generate unique IDs
const generateId = () => Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);

const DATABASE_ID = generateId();
const USER_COLLECTION_ID = generateId();
const BANK_COLLECTION_ID = generateId();
const TRANSACTION_COLLECTION_ID = generateId();
const ITEM_COLLECTION_ID = generateId();

// Collection definitions
const collections = {
  users: {
    id: USER_COLLECTION_ID,
    name: 'Users',
    attributes: [
      { type: 'string', key: 'userId', size: 256, required: true },
      { type: 'email', key: 'email', required: true },
      { type: 'string', key: 'firstName', size: 256, required: true },
      { type: 'string', key: 'lastName', size: 256, required: true },
      { type: 'string', key: 'name', size: 256, required: true },
      { type: 'string', key: 'address1', size: 256, required: true },
      { type: 'string', key: 'city', size: 256, required: true },
      { type: 'string', key: 'state', size: 10, required: true },
      { type: 'string', key: 'postalCode', size: 20, required: true },
      { type: 'string', key: 'dateOfBirth', size: 20, required: true },
      { type: 'string', key: 'ssn', size: 20, required: true },
      { type: 'string', key: 'dwollaCustomerId', size: 256, required: true },
      { type: 'string', key: 'dwollaCustomerUrl', size: 512, required: true },
    ]
  },
  banks: {
    id: BANK_COLLECTION_ID,
    name: 'Banks',
    attributes: [
      { type: 'string', key: 'userId', size: 256, required: true },
      { type: 'string', key: 'bankId', size: 256, required: true },
      { type: 'string', key: 'accountId', size: 256, required: true },
      { type: 'string', key: 'accessToken', size: 512, required: true },
      { type: 'string', key: 'fundingSourceUrl', size: 512, required: true },
      { type: 'string', key: 'shareableId', size: 256, required: true },
    ]
  },
  transactions: {
    id: TRANSACTION_COLLECTION_ID,
    name: 'Transactions',
    attributes: [
      { type: 'string', key: 'name', size: 256, required: true },
      { type: 'string', key: 'amount', size: 256, required: true },
      { type: 'string', key: 'channel', size: 256, required: true },
      { type: 'string', key: 'category', size: 256, required: true },
      { type: 'string', key: 'senderId', size: 256, required: true },
      { type: 'string', key: 'senderBankId', size: 256, required: true },
      { type: 'string', key: 'receiverId', size: 256, required: true },
      { type: 'string', key: 'receiverBankId', size: 256, required: true },
      { type: 'email', key: 'email', required: true },
    ]
  },
  items: {
    id: ITEM_COLLECTION_ID,
    name: 'Items',
    attributes: []
  }
};

async function createAttribute(databaseId, collectionId, attr) {
  try {
    if (attr.type === 'string') {
      await databases.createStringAttribute(
        databaseId,
        collectionId,
        attr.key,
        attr.size,
        attr.required
      );
    } else if (attr.type === 'email') {
      await databases.createEmailAttribute(
        databaseId,
        collectionId,
        attr.key,
        attr.required
      );
    }
    console.log(`    ✓ Created attribute: ${attr.key}`);
  } catch (error) {
    if (error.code === 409) {
      console.log(`    ⚠ Attribute already exists: ${attr.key}`);
    } else {
      throw error;
    }
  }
}

async function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function setup() {
  console.log('');
  console.log('🚀 Appwrite Database Setup for Atmabiswas');
  console.log('================================================');
  console.log('');

  try {
    // Create database
    console.log('📦 Creating database...');
    await databases.create(DATABASE_ID, 'Atmabiswas');
    console.log(`  ✓ Database created: ${DATABASE_ID}`);
    console.log('');

    // Create collections
    for (const [key, collection] of Object.entries(collections)) {
      console.log(`📁 Creating ${collection.name} collection...`);
      
      await databases.createCollection(
        DATABASE_ID,
        collection.id,
        collection.name,
        [
          Permission.create(Role.any()),
          Permission.read(Role.any()),
          Permission.update(Role.any()),
          Permission.delete(Role.any()),
        ]
      );
      console.log(`  ✓ Collection created: ${collection.id}`);

      // Create attributes
      for (const attr of collection.attributes) {
        await createAttribute(DATABASE_ID, collection.id, attr);
        await sleep(500); // Small delay to avoid rate limiting
      }
      console.log('');
    }

    // Output the .env values
    console.log('================================================');
    console.log('✅ Setup complete! Add these to your .env file:');
    console.log('================================================');
    console.log('');
    console.log(`APPWRITE_DATABASE_ID=${DATABASE_ID}`);
    console.log(`APPWRITE_USER_COLLECTION_ID=${USER_COLLECTION_ID}`);
    console.log(`APPWRITE_BANK_COLLECTION_ID=${BANK_COLLECTION_ID}`);
    console.log(`APPWRITE_TRANSACTION_COLLECTION_ID=${TRANSACTION_COLLECTION_ID}`);
    console.log(`APPWRITE_ITEM_COLLECTION_ID=${ITEM_COLLECTION_ID}`);
    console.log('');

  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.code === 401) {
      console.error('   Invalid API key. Make sure you created an API key with all scopes.');
    } else if (error.code === 404) {
      console.error('   Project not found. Check your NEXT_PUBLIC_APPWRITE_PROJECT value.');
    }
    process.exit(1);
  }
}

setup();
