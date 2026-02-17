import Driver from '../models/Driver.js';

export const assignDriver = async (req, res) => {
  try {
    const driver = await Driver.findOneAndUpdate(
      { isAvailable: true, status: 'active' },
      { isAvailable: false, status: 'assigned' },
      { new: true }
    );

    if (!driver) {
      return res.status(404).json({ message: 'No available drivers right now' });
    }

    return res.status(200).json({
      driverId: driver._id,
      name: driver.name,
      phone: driver.phone,
      cabNumber: driver.cabNumber,
      imageUrl: driver.imageUrl,
      rating: driver.rating,
    });
  } catch (error) {
    console.error('[Driver] assign error:', error);
    res.status(500).json({ message: 'Internal Server Error' });
  }
};

export const getDriverProfile = async (req, res) => {
  try {
    const driver = await Driver.findOne({ user: req.user._id });
    if (!driver) {
      return res.status(404).json({ message: 'Driver profile not found' });
    }
    res.json(driver);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const toggleDutyStatus = async (req, res) => {
  try {
    const driver = await Driver.findOne({ user: req.user._id });
    if (!driver) {
      return res.status(404).json({ message: 'Driver profile not found' });
    }

    const newStatus = driver.status === 'inactive' ? 'active' : 'inactive';
    driver.status = newStatus;
    driver.isAvailable = newStatus === 'active';
    await driver.save();

    res.json({ message: `Duty status updated to ${newStatus}`, status: newStatus });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

