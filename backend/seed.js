require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const Customer = require('./models/Customer');
const Hub = require('./models/Hub');

const seedUsers = [
  {
    name: 'Demo Customer',
    email: 'customer@swiftparcel.com',
    password: 'Customer@1234',
    phone: '9000000001',
    role: 'customer',
  },
  {
    name: 'Demo Agent',
    email: 'agent@swiftparcel.com',
    password: 'Agent@1234',
    phone: '9000000002',
    role: 'agent',
  },
  {
    name: 'Demo Admin',
    email: 'admin@swiftparcel.com',
    password: 'Admin@1234',
    phone: '9000000003',
    role: 'admin',
  },
];

const seedHubs = [
  {
    name: 'CHARUSAT Changa Hub',
    city: 'Anand',
    pincode: '388421',
    isOperational: true,
  },
  {
    name: 'Ahmedabad Central Hub',
    city: 'Ahmedabad',
    pincode: '380001',
    isOperational: true,
  },
  {
    name: 'Vadodara Express Hub',
    city: 'Vadodara',
    pincode: '390001',
    isOperational: true,
  },
  {
    name: 'Surat Maintenance Hub',
    city: 'Surat',
    pincode: '395003',
    isOperational: false,
  },
];

async function runSeed() {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is not defined in .env');
    }

    await mongoose.connect(process.env.MONGO_URI);

    const seededUsers = [];
    for (const user of seedUsers) {
      const hashedPassword = await bcrypt.hash(user.password, 10);
      const doc = await Customer.findOneAndUpdate(
        { email: user.email.toLowerCase() },
        {
          $set: {
            name: user.name,
            email: user.email.toLowerCase(),
            password: hashedPassword,
            phone: user.phone,
            role: user.role,
          },
        },
        { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
      );
      seededUsers.push({
        role: doc.role,
        email: doc.email,
        password: user.password,
      });
    }

    const seededHubs = [];
    for (const hub of seedHubs) {
      const doc = await Hub.findOneAndUpdate(
        { name: hub.name },
        {
          $set: {
            name: hub.name,
            city: hub.city,
            pincode: hub.pincode,
            isOperational: hub.isOperational,
          },
        },
        { upsert: true, new: true, runValidators: true, setDefaultsOnInsert: true }
      );
      seededHubs.push(doc);
    }

    console.log('\n=== Seed Summary ===');
    console.log('Demo Credentials:');
    for (const u of seededUsers) {
      console.log(`  - ${u.role.padEnd(8)} | ${u.email} | ${u.password}`);
    }

    console.log('\nHub States:');
    for (const h of seededHubs) {
      console.log(`  - ${h.name} (${h.city}, ${h.pincode}) | isOperational: ${h.isOperational}`);
    }
    console.log('====================\n');
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

runSeed();
