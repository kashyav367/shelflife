import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import userModel from "./auth-model.js";
import ApiError from "../../common/utils/api-error.js";

import {
    generateAccessToken,
    generateRefreshToken,
    verifyRefreshToken
} from "../../common/utils/jwt-utils.js";

// SIGNUP
const register = async ({
    firstName,
    lastName,
    username,
    email,
    phoneNumber,
    password
}) => {

    if (
        !firstName?.trim() ||
        !lastName?.trim() ||
        !username?.trim() ||
        !email?.trim() ||
        !phoneNumber?.trim() ||
        !password
    ) {
        throw ApiError.badRequest("All fields are required");
    }

    firstName = firstName.trim();
    lastName = lastName.trim();
    username = username.trim().toLowerCase();
    email = email.trim().toLowerCase();
    phoneNumber = phoneNumber.trim();

    if (password.length < 8) {
        throw ApiError.badRequest(
            "Password must be at least 8 characters"
        );
    }

    const userExist = await userModel.findOne({
        $or: [
            { email },
            { username }
        ]
    });

    if (userExist) {
        throw ApiError.forbidden(
            "Email or username already exists"
        );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await userModel.create({
        firstName,
        lastName,
        username,
        email,
        phoneNumber,
        password: hashedPassword
    });

    return {
        userId: newUser._id,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
        username: newUser.username,
        email: newUser.email,
        phoneNumber: newUser.phoneNumber
    };
};

// LOGIN
const login = async ({ email, password }) => {

    if (!email?.trim() || !password) {
        throw ApiError.badRequest(
            "Email and password are required"
        );
    }

    email = email.trim().toLowerCase();

    const userExist = await userModel.findOne({ email });

    if (!userExist) {
        throw ApiError.forbidden(
            "Invalid email or password"
        );
    }

    const correctPassword = await bcrypt.compare(
        password,
        userExist.password
    );

    if (!correctPassword) {
        throw ApiError.forbidden(
            "Invalid email or password"
        );
    }

    const accessToken = generateAccessToken({
        userId: userExist._id
    });

    const refreshToken = generateRefreshToken({
        userId: userExist._id
    });

    return {
        accessToken,
        refreshToken,
        user: {
            userId: userExist._id,
            firstName: userExist.firstName,
            lastName: userExist.lastName,
            username: userExist.username,
            email: userExist.email,
            phoneNumber: userExist.phoneNumber
        }
    };
};

// REFRESH TOKEN
const refresh = async (token) => {

    if (!token) {
        throw ApiError.unauthorized(
            "Refresh token missing"
        );
    }

    const decoded = verifyRefreshToken(token);

    const userExists = await userModel.findOne({
        _id: decoded.userId
    });

    if (!userExists) {
        throw ApiError.notFound("User not found");
    }

    const accessToken = generateAccessToken({
        userId: userExists._id
    });

    return { accessToken };
};

// GET ME
const getMe = async (userId) => {

    if (!userId) {
        throw ApiError.notFound("User not found");
    }

    const userExist = await userModel.findById(userId);

    if (!userExist) {
        throw ApiError.notFound("User not found");
    }

    return {
        user: {
            userId: userExist._id,
            firstName: userExist.firstName,
            lastName: userExist.lastName,
            username: userExist.username,
            email: userExist.email,
            phoneNumber: userExist.phoneNumber
        }
    };
};

export {
    register,
    login,
    refresh,
    getMe
};