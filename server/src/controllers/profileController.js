import prisma from '../config/db.js';
import {
  deleteStoredProfilePhoto,
  isStoredProfilePhoto,
  parseAdditionalPhotos,
  resolveProfilePhotoUrls,
  uploadProfilePhoto as uploadProfilePhotoToSupabase,
} from '../services/profilePhotoStorage.js';

const EDITABLE_PROFILE_FIELDS = [
  'fullName',
  'gender',
  'dateOfBirth',
  'maritalStatus',
  'height',
  'weight',
  'city',
  'state',
  'permanentCity',
  'permanentState',
  'country',
  'aboutMe',
  'expectations',
  'highestQualification',
  'course',
  'college',
  'occupation',
  'companyName',
  'annualIncome',
  'workLocation',
  'fatherName',
  'fatherOccupation',
  'motherName',
  'motherOccupation',
  'brothers',
  'sisters',
  'familyType',
  'familyStatus',
  'religion',
  'caste',
  'subCaste',
  'gotra',
  'manglikStatus',
  'motherTongue',
  'birthPlace',
  'diet',
  'smoking',
  'drinking',
  'hobbies',
];

const EDITABLE_PARTNER_PREFERENCE_FIELDS = [
  'ageMin',
  'ageMax',
  'heightMin',
  'heightMax',
  'education',
  'occupation',
  'locations',
  'religions',
  'castes',
  'otherExpectations',
];

const pickFields = (source, fields) => Object.fromEntries(
  fields
    .filter((field) => Object.hasOwn(source, field))
    .map((field) => [field, source[field]]),
);

/**
 * SQLite stores arrays as JSON strings.
 * This helper converts arrays/values to a JSON string or null.
 */
const stringifyField = (val) => {
  if (val === undefined || val === null) return null;
  if (Array.isArray(val)) return val.length > 0 ? JSON.stringify(val) : null;
  return typeof val === 'string' ? val : JSON.stringify(val);
};

export const createProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const existingProfile = await prisma.profile.findUnique({ where: { userId } });
    if (existingProfile) {
      return res.status(409).json({
        success: false,
        message: 'Profile already exists. Use PUT to update.',
      });
    }

    const {
      fullName, gender, dateOfBirth, maritalStatus,
      height, weight, city, state, permanentCity, permanentState, country, aboutMe, expectations,
      highestQualification, course, college, occupation, companyName, annualIncome, workLocation,
      fatherName, fatherOccupation, motherName, motherOccupation,
      brothers, sisters, familyType, familyStatus,
      religion, caste, subCaste, gotra, manglikStatus, motherTongue,
      birthPlace, diet, smoking, drinking, hobbies,
      partnerPreference,
    } = req.body;

    const profileData = {
      userId,
      fullName,
      gender,
      dateOfBirth: new Date(dateOfBirth),
      maritalStatus,
      height: height ? parseFloat(height) : null,
      weight: weight ? parseFloat(weight) : null,
      city,
      state,
      permanentCity,
      permanentState,
      country: country || 'India',
      aboutMe,
      expectations,
      highestQualification,
      course,
      college,
      occupation,
      companyName,
      annualIncome,
      workLocation,
      fatherName,
      fatherOccupation,
      motherName,
      motherOccupation,
      brothers: brothers ? parseInt(brothers) : 0,
      sisters: sisters ? parseInt(sisters) : 0,
      familyType,
      familyStatus,
      religion,
      caste,
      subCaste,
      gotra,
      manglikStatus,
      motherTongue,
      birthPlace,
      diet,
      smoking,
      drinking,
      hobbies: hobbies ? (typeof hobbies === 'string' ? hobbies : JSON.stringify(hobbies)) : null,
    };

    const createData = { ...profileData };

    if (partnerPreference) {
      createData.partnerPreference = {
        create: {
          ageMin: partnerPreference.ageMin || 21,
          ageMax: partnerPreference.ageMax || 35,
          heightMin: partnerPreference.heightMin ? parseFloat(partnerPreference.heightMin) : null,
          heightMax: partnerPreference.heightMax ? parseFloat(partnerPreference.heightMax) : null,
          education: stringifyField(partnerPreference.education),
          occupation: stringifyField(partnerPreference.occupation),
          locations: stringifyField(partnerPreference.locations),
          religions: stringifyField(partnerPreference.religions),
          castes: stringifyField(partnerPreference.castes),
          otherExpectations: partnerPreference.otherExpectations || null,
        },
      };
    }

    const profile = await prisma.profile.create({
      data: createData,
      include: { partnerPreference: true },
    });

    res.status(201).json({
      success: true,
      message: 'Profile created successfully',
      data: {
        ...profile,
        phone: req.user.phone || null,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const existingProfile = await prisma.profile.findUnique({
      where: { userId },
      include: { partnerPreference: true },
    });

    if (!existingProfile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found. Create one first.',
      });
    }

    const requestBody = req.body && typeof req.body === 'object' && !Array.isArray(req.body)
      ? req.body
      : {};
    const profileFields = pickFields(requestBody, EDITABLE_PROFILE_FIELDS);
    const rawPartnerPreference = requestBody.partnerPreference;
    if (rawPartnerPreference !== undefined
      && rawPartnerPreference !== null
      && (typeof rawPartnerPreference !== 'object' || Array.isArray(rawPartnerPreference))) {
      return res.status(400).json({
        success: false,
        message: 'Partner preferences must be an object.',
      });
    }
    const partnerPreference = rawPartnerPreference
      ? pickFields(rawPartnerPreference, EDITABLE_PARTNER_PREFERENCE_FIELDS)
      : null;
    const hasPartnerPreferenceFields = Boolean(
      partnerPreference && Object.keys(partnerPreference).length > 0,
    );

    if (Object.keys(profileFields).length === 0 && !hasPartnerPreferenceFields) {
      return res.status(400).json({
        success: false,
        message: 'No editable profile fields were provided.',
      });
    }

    // These columns are required in Prisma. Profile edits may submit blank
    // values (for example, while changing only a photo); preserve the stored
    // values instead of passing empty strings/null into Prisma.
    if (typeof profileFields.fullName === 'string') {
      const fullName = profileFields.fullName.trim();
      if (fullName) profileFields.fullName = fullName;
      else delete profileFields.fullName;
    }
    if (profileFields.dateOfBirth) {
      profileFields.dateOfBirth = new Date(profileFields.dateOfBirth);
    } else {
      delete profileFields.dateOfBirth;
    }
    if (profileFields.hobbies !== undefined) {
      let hobbyValues = [];
      if (Array.isArray(profileFields.hobbies)) {
        hobbyValues = profileFields.hobbies;
      } else if (typeof profileFields.hobbies === 'string') {
        const rawHobbies = profileFields.hobbies.trim();
        try {
          const parsedHobbies = JSON.parse(rawHobbies);
          hobbyValues = Array.isArray(parsedHobbies) ? parsedHobbies : rawHobbies.split(',');
        } catch {
          hobbyValues = rawHobbies.split(',');
        }
      }
      hobbyValues = hobbyValues
        .filter((hobby) => typeof hobby === 'string')
        .map((hobby) => hobby.trim())
        .filter(Boolean);
      profileFields.hobbies = hobbyValues.length ? JSON.stringify(hobbyValues) : null;
    }

    // Clean up numeric fields
    if (profileFields.height) profileFields.height = parseFloat(profileFields.height);
    if (profileFields.weight) profileFields.weight = parseFloat(profileFields.weight);
    if (profileFields.brothers) profileFields.brothers = parseInt(profileFields.brothers);
    if (profileFields.sisters) profileFields.sisters = parseInt(profileFields.sisters);

    const updateData = { ...profileFields };

    if (hasPartnerPreferenceFields) {
      // Serialize array fields for SQLite
      const prefData = {
        ...partnerPreference,
        heightMin: partnerPreference.heightMin ? parseFloat(partnerPreference.heightMin) : undefined,
        heightMax: partnerPreference.heightMax ? parseFloat(partnerPreference.heightMax) : undefined,
      };
      if (partnerPreference.education !== undefined) prefData.education = stringifyField(partnerPreference.education);
      if (partnerPreference.occupation !== undefined) prefData.occupation = stringifyField(partnerPreference.occupation);
      if (partnerPreference.locations !== undefined) prefData.locations = stringifyField(partnerPreference.locations);
      if (partnerPreference.religions !== undefined) prefData.religions = stringifyField(partnerPreference.religions);
      if (partnerPreference.castes !== undefined) prefData.castes = stringifyField(partnerPreference.castes);

      if (existingProfile.partnerPreference) {
        updateData.partnerPreference = {
          update: prefData,
        };
      } else {
        updateData.partnerPreference = {
          create: {
            ageMin: prefData.ageMin || 21,
            ageMax: prefData.ageMax || 35,
            heightMin: prefData.heightMin || null,
            heightMax: prefData.heightMax || null,
            education: stringifyField(partnerPreference.education),
            occupation: stringifyField(partnerPreference.occupation),
            locations: stringifyField(partnerPreference.locations),
            religions: stringifyField(partnerPreference.religions),
            castes: stringifyField(partnerPreference.castes),
            otherExpectations: partnerPreference.otherExpectations || null,
          },
        };
      }
    }

    const profile = await prisma.profile.update({
      where: { userId },
      data: updateData,
      include: { partnerPreference: true },
    });

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      // The editor only needs confirmation. Keep this save response independent
      // of Storage URL signing; profile photos are resolved on profile reads.
      data: { id: profile.id, updatedAt: profile.updatedAt },
    });
  } catch (error) {
    next(error);
  }
};

export const getProfile = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const profile = await prisma.profile.findUnique({
      where: { userId },
      include: {
        partnerPreference: true,
        user: {
          select: {
            id: true,
            email: true,
            phone: true,
          },
        },
      },
    });

    if (!profile) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found',
      });
    }

    let profileData = {
      ...profile,
      phone: profile.user?.phone || null,
    };
    try {
      profileData = await resolveProfilePhotoUrls(profileData);
    } catch (error) {
      // Keep editing available if the profile-photo Storage service is down.
      console.warn('Profile photo URL signing failed while loading own profile:', error.message);
    }

    res.status(200).json({ success: true, data: profileData });
  } catch (error) {
    next(error);
  }
};

export const getProfileById = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if the requester is blocked by the profile owner or has blocked them
    const blocked = await prisma.blockedUser.findFirst({
      where: {
        OR: [
          { blockerId: id, blockedId: req.user.id },
          { blockerId: req.user.id, blockedId: id },
        ],
      },
    });

    if (blocked) {
      return res.status(403).json({
        success: false,
        message: 'Unable to view this profile',
      });
    }

    const profile = await prisma.profile.findFirst({
      where: {
        OR: [
          { id },
          { userId: id },
        ],
      },
      include: {
        partnerPreference: true,
        user: {
          select: {
            id: true,
            phone: true,
            isActive: true,
            isProfileComplete: true,
            lastLogin: true,
          },
        },
      },
    });

    if (!profile || !profile.user?.isActive) {
      return res.status(404).json({
        success: false,
        message: 'Profile not found',
      });
    }

    // Check if requester and profile owner are mutually matched OR viewing own profile
    const isSelf = profile.userId === req.user.id;
    if (!isSelf && (!profile.profilePhoto || !profile.user.isProfileComplete)) {
      return res.status(404).json({ success: false, message: 'Profile not found' });
    }
    const match = await prisma.match.findFirst({
      where: {
        OR: [
          { user1Id: req.user.id, user2Id: profile.userId },
          { user1Id: profile.userId, user2Id: req.user.id },
        ],
      },
    });

    // Check if requester has already sent an interest/request to this profile
    const sentInterest = await prisma.interest.findFirst({
      where: {
        senderId: req.user.id,
        receiverId: profile.userId,
      },
    });

    const isMatched = !!match;
    const hasSentInterest = !!sentInterest;

    const responseData = {
      ...profile,
      isMatched,
      hasSentInterest,
      phone: (isMatched || isSelf) ? profile.user?.phone || null : null,
      user: {
        id: profile.user.id,
        isActive: profile.user.isActive,
        lastLogin: profile.user.lastLogin,
      },
    };

    res.status(200).json({
      success: true,
      data: await resolveProfilePhotoUrls(responseData),
    });
  } catch (error) {
    next(error);
  }
};

export const getRecommendedProfiles = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const take = 8;

    // Get blocked user IDs
    const blockedRelations = await prisma.blockedUser.findMany({
      where: {
        OR: [
          { blockerId: userId },
          { blockedId: userId },
        ],
      },
      select: { blockerId: true, blockedId: true },
    });

    const blockedUserIds = new Set();
    blockedRelations.forEach((b) => {
      blockedUserIds.add(b.blockerId);
      blockedUserIds.add(b.blockedId);
    });
    blockedUserIds.delete(userId);

    const requesterProfile = await prisma.profile.findUnique({
      where: { userId },
      select: { gender: true },
    });

    if (!requesterProfile?.gender) {
      return res.status(404).json({
        success: false,
        message: 'Complete your profile to receive recommendations',
      });
    }

    const targetGender = requesterProfile.gender.toUpperCase() === 'FEMALE' ? 'MALE' : 'FEMALE';
    const where = {
      userId: { not: userId, notIn: Array.from(blockedUserIds) },
      user: { isActive: true, isProfileComplete: true },
      gender: targetGender,
    };

    const profiles = await prisma.profile.findMany({
      where,
      take,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            lastLogin: true,
          },
        },
      },
    });

    const visibleProfiles = profiles.filter((profile) => profile.profilePhoto);
    res.status(200).json({
      success: true,
      data: await resolveProfilePhotoUrls(visibleProfiles),
    });
  } catch (error) {
    next(error);
  }
};

export const searchProfiles = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const page = Math.max(1, Number.parseInt(req.query.page, 10) || 1);
    const limit = Math.min(24, Math.max(1, Number.parseInt(req.query.limit, 10) || 12));
    const skip = (page - 1) * limit;

    const [blockedRelations, requesterProfile] = await Promise.all([
      prisma.blockedUser.findMany({
        where: { OR: [{ blockerId: userId }, { blockedId: userId }] },
        select: { blockerId: true, blockedId: true },
      }),
      prisma.profile.findUnique({ where: { userId }, select: { gender: true } }),
    ]);

    const blockedUserIds = new Set();
    blockedRelations.forEach(({ blockerId, blockedId }) => {
      blockedUserIds.add(blockerId);
      blockedUserIds.add(blockedId);
    });
    blockedUserIds.delete(userId);

    const where = {
      userId: { not: userId, notIn: [...blockedUserIds] },
      user: { isActive: true, isProfileComplete: true },
    };

    if (requesterProfile?.gender) {
      where.gender = requesterProfile.gender.toUpperCase() === 'FEMALE' ? 'MALE' : 'FEMALE';
    }

    const { ageMin, ageMax, city, religion, maritalStatus, education } = req.query;
    if (city) where.city = { contains: String(city).trim() };
    if (religion) where.religion = { contains: String(religion).trim() };
    if (maritalStatus) where.maritalStatus = String(maritalStatus);
    if (education) where.highestQualification = { contains: String(education).trim() };

    const now = new Date();
    const dateOfBirth = {};
    const minAgeValue = Number.parseInt(ageMin, 10);
    const maxAgeValue = Number.parseInt(ageMax, 10);
    if (Number.isFinite(maxAgeValue)) {
      dateOfBirth.gte = new Date(now.getFullYear() - maxAgeValue - 1, now.getMonth(), now.getDate());
    }
    if (Number.isFinite(minAgeValue)) {
      dateOfBirth.lte = new Date(now.getFullYear() - minAgeValue, now.getMonth(), now.getDate());
    }
    if (Object.keys(dateOfBirth).length) where.dateOfBirth = dateOfBirth;

    const sortBy = ['newest', 'ageAsc', 'ageDesc', 'nameAsc'].includes(req.query.sortBy)
      ? req.query.sortBy
      : 'newest';
    const orderBy = sortBy === 'ageAsc'
      ? { dateOfBirth: 'desc' }
      : sortBy === 'ageDesc'
        ? { dateOfBirth: 'asc' }
        : sortBy === 'nameAsc'
          ? { fullName: 'asc' }
          : { createdAt: 'desc' };

    const [profiles, total] = await Promise.all([
      prisma.profile.findMany({
        where,
        skip,
        take: limit,
        orderBy,
        include: { user: { select: { id: true, lastLogin: true } } },
      }),
      prisma.profile.count({ where }),
    ]);

    res.status(200).json({
      success: true,
      data: await resolveProfilePhotoUrls(profiles.filter((profile) => profile.profilePhoto)),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

export const uploadPhoto = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded',
      });
    }

    const { type = 'profile' } = req.query;
    const userId = req.user.id;

    if (type === 'profile') {
      const existingProfile = await prisma.profile.findUnique({
        where: { userId },
        select: { profilePhoto: true, additionalPhotos: true },
      });
      if (!existingProfile) {
        return res.status(404).json({ success: false, message: 'Profile not found' });
      }

      const photoReference = await uploadProfilePhotoToSupabase(req.file, userId);
      try {
        await prisma.profile.update({
          where: { userId },
          data: { profilePhoto: photoReference },
        });
      } catch (error) {
        await deleteStoredProfilePhoto(photoReference).catch((cleanupError) => {
          console.error('Failed to clean up an unreferenced Supabase profile photo:', cleanupError.message);
        });
        throw error;
      }

      if (isStoredProfilePhoto(existingProfile.profilePhoto)) {
        await deleteStoredProfilePhoto(existingProfile.profilePhoto).catch((cleanupError) => {
          console.error('Failed to remove the previous Supabase profile photo:', cleanupError.message);
        });
      }
      await prisma.user.update({ where: { id: userId }, data: { isProfileComplete: true } });

      const { profilePhoto } = await resolveProfilePhotoUrls({ profilePhoto: photoReference });
      return res.status(200).json({
        success: true,
        message: 'Photo uploaded successfully',
        data: { url: profilePhoto },
      });
    }

    const profile = await prisma.profile.findUnique({ where: { userId } });
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found' });
    const photos = parseAdditionalPhotos(profile.additionalPhotos);
    if (photos.length >= 5) {
      return res.status(400).json({ success: false, code: 'PHOTO_LIMIT_REACHED', message: 'You can upload up to 5 additional photos.' });
    }
    const photoReference = await uploadProfilePhotoToSupabase(req.file, userId);
    const updatedPhotos = [...photos, photoReference];
    try {
      await prisma.profile.update({ where: { userId }, data: { additionalPhotos: JSON.stringify(updatedPhotos) } });
    } catch (error) {
      await deleteStoredProfilePhoto(photoReference).catch(() => {});
      throw error;
    }
      if (profile.profilePhoto) {
      await prisma.user.update({ where: { id: userId }, data: { isProfileComplete: true } });
    }
    const resolvedPhotos = await resolveProfilePhotoUrls({ additionalPhotos: [photoReference] });

    res.status(200).json({
      success: true,
      message: 'Photo uploaded successfully',
      data: resolvedPhotos.additionalPhotos[0],
    });
  } catch (error) {
    if (error.code === 'SUPABASE_STORAGE_NOT_CONFIGURED') {
      return res.status(503).json({
        success: false,
        code: 'PHOTO_STORAGE_NOT_CONFIGURED',
        message: 'Supabase profile photo storage is not configured on the server',
      });
    }
    next(error);
  }
};

export const deleteAdditionalPhoto = async (req, res, next) => {
  try {
    const reference = req.body?.photoReference;
    if (typeof reference !== 'string' || !reference.startsWith('http') && !isStoredProfilePhoto(reference)) {
      return res.status(400).json({ success: false, message: 'Invalid additional photo reference.' });
    }
    const profile = await prisma.profile.findUnique({ where: { userId: req.user.id } });
    if (!profile) return res.status(404).json({ success: false, message: 'Profile not found.' });
    const photos = parseAdditionalPhotos(profile.additionalPhotos);
    if (!photos.includes(reference)) return res.status(404).json({ success: false, message: 'Photo not found.' });
    const remaining = photos.filter((photo) => photo !== reference);
    await prisma.profile.update({ where: { userId: req.user.id }, data: { additionalPhotos: JSON.stringify(remaining) } });
    if (isStoredProfilePhoto(reference)) {
      await deleteStoredProfilePhoto(reference).catch((error) => console.warn('Could not delete removed additional photo:', error.message));
    }
    res.status(200).json({ success: true, data: { removed: true } });
  } catch (error) {
    next(error);
  }
};
