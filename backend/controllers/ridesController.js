import { getDrivingDistanceKm } from '../services/graphHopperService.js';
import { pricingService } from '../services/pricingService.js';

// Simple ride catalog (could be fetched from DB)
const rideCatalog = {
  economy: { perKmRate: 12 },
  premium: { perKmRate: 18 },
  suv: { perKmRate: 25 },
  luxury: { perKmRate: 40 },
};

export const calculateRideFare = async (req, res) => {
  try {
    const {
      pickupLocation,
      dropLocation,
      rideType,
      perKmRate,
      chauffeur,
      days = 1,
      estimatedKmPerDay,
      carPriceDay,
      pickupBranchId,
      returnBranchId
    } = req.body;

    if (!pickupLocation || !rideType) {
      return res.status(400).json({ message: 'pickupLocation and rideType are required' });
    }

    let distanceKm = 0;

    if (rideType !== 'rental') {
      if (!dropLocation) {
        return res.status(400).json({ message: 'dropLocation is required for non-rental rides' });
      }
      try {
        distanceKm = await getDrivingDistanceKm(pickupLocation, dropLocation);
      } catch (err) {
        console.error('[Ride Fare] Distance error:', err.message);
        return res.status(500).json({ message: 'Could not calculate distance. Please check addresses.' });
      }
    }

    const pricingResponse = await pricingService.calculateDynamicPrice({
      rideType,
      pickupLocation,
      dropLocation,
      days,
      withDriver: !!chauffeur,
      distance: distanceKm,
      estimatedKmPerDay: estimatedKmPerDay || (rideType === 'rental' ? 100 : 0),
      carPriceDay: carPriceDay || 2000,
      perKmRate: perKmRate || 12,
      pickupBranchId,
      returnBranchId
    });

    return res.status(200).json({
      fareBreakdown: {
        ...pricingResponse
      },
      distanceKm: pricingResponse.distanceCharge?.km || distanceKm,
      rideType: rideType.toLowerCase(),
      chauffeur: Boolean(chauffeur),
      days: Number(days),
      total: pricingResponse.totalAmount // Mapping totalAmount to total for frontend compatibility
    });
  } catch (error) {
    console.error('[Ride Fare] Error:', error);
    res.status(500).json({ message: error.message || 'Internal Server Error' });
  }
};
