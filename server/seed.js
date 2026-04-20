const mongoose = require('mongoose');
const Service = require('./models/Service');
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

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('Connected to MongoDB');
    await Service.deleteMany({});
    await Service.insertMany(services);
    console.log(`Database seeded with ${services.length} services!`);
    process.exit();
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
