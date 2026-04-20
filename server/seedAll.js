const mongoose = require('mongoose');
const Service = require('./models/Service');
const User = require('./models/User');
require('dotenv').config();

const services = [
  { name: 'Electrician', description: 'Installing, maintaining, and repairing electrical control, wiring, and lighting systems.', rate: 250, category: 'Home Maintenance' },
  { name: 'Plumber', description: 'Plumbers install and repair pipes and fixtures that carry water, gas, or other fluids.', rate: 250, category: 'Home Maintenance' },
  { name: 'Painter', description: 'Professional painting services for interior and exterior walls, ceilings, and trim.', rate: 250, category: 'Home Renovation' },
  { name: 'Air Conditioner', description: 'AC inspection, maintenance, and repair of compressor, fan motor, and thermostat.', rate: 250, category: 'Appliance Repairs' },
  { name: 'Carpenter', description: 'Construct, install, and repair residential and commercial structures and fixtures.', rate: 250, category: 'Home Renovation' },
  { name: 'CCTV', description: 'Install CCTV camera systems, access control panels, both analog and digital IP systems.', rate: 250, category: 'Electronic Repairs' },
  { name: 'Ceiling', description: 'Install suspended ceilings and conceal wiring, pipework, and HVAC systems.', rate: 250, category: 'Home Renovation' },
  { name: 'Deep Cleaning', description: 'Professional deep cleaning services for offices, homes, hotels, and public areas.', rate: 250, category: 'Home Maintenance' },
  { name: 'Fridge', description: 'Install, repair, and troubleshoot refrigeration systems in homes and businesses.', rate: 250, category: 'Appliance Repairs' },
  { name: 'Furniture Refurbishing', description: 'Sanding, repolishing, reupholstering, and restoring furniture to like-new condition.', rate: 250, category: 'Home Renovation' },
  { name: 'Laptop', description: 'Hardware setup, software installation, diagnostics, and repair for laptops and PCs.', rate: 250, category: 'Electronic Repairs' },
  { name: 'Printer', description: 'Operate, maintain, and repair various types of printing machines and peripherals.', rate: 250, category: 'Electronic Repairs' },
  { name: 'Spa', description: 'Body treatments, massages, facials, waxing, and manicure/pedicure services.', rate: 250, category: 'Beauty & Self Care' },
  { name: 'Washing Machine', description: 'Install, repair, and troubleshoot washing machine systems in homes.', rate: 250, category: 'Appliance Repairs' },
  { name: 'Salon for Men', description: 'Hair cutting, styling, coloring, and grooming services for men.', rate: 250, category: 'Beauty & Self Care' },
  { name: 'Salon for Women', description: 'Shampooing, cutting, styling, coloring, facials, and skincare therapies.', rate: 250, category: 'Beauty & Self Care' },
  { name: 'Television', description: 'TV installation, diagnostics, fault assessment, and repair services.', rate: 250, category: 'Electronic Repairs' }
];

const seedAll = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/homeservice';
    await mongoose.connect(mongoUri);
    console.log('Connected to MongoDB');

    // 1. Seed Services
    console.log('Seeding services...');
    await Service.deleteMany({});
    await Service.insertMany(services);
    console.log(`- Successfully seeded ${services.length} services!`);

    // 2. Seed Admin
    console.log('Checking for Admin account...');
    const adminExists = await User.findOne({ email: 'admin@homeservice.com' });
    if (!adminExists) {
        const admin = new User({
            username: 'admin',
            email: 'admin@homeservice.com',
            password: 'adminpassword123',
            role: 'admin'
        });
        await admin.save();
        console.log('- Admin account created (admin@homeservice.com / adminpassword123)');
    } else {
        console.log('- Admin already exists');
    }

    console.log('\n✅ Database initialization complete!');
    process.exit();
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    process.exit(1);
  }
};

seedAll();
