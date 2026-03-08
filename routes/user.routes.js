import express from 'express';
import { db } from '../db/index.js';
import { usersTable } from '../models/index.js';
import { randomBytes, createHmac } from 'crypto';
import { signupPostRequestBodySchema, loginPostRequestBodySchema } from '../validation/request.validation.js';
import { getUserByEmail } from '../services/user.services.js';
import jwt from 'jsonwebtoken';

const router = express.Router();


router.post('/signup', async (req, res) => {             
    const validationResult = await signupPostRequestBodySchema.safeParseAsync(req.body);
    if(validationResult.error){
        return res.status(400).json({ error: validationResult.error.issues });
    }
    const { firstname, lastname, email, password } = validationResult.data;

    const existingUser = await getUserByEmail(email);

    if(existingUser){
        return res.status(400).json({ error: `User with email ${email} already exists` });
    }
    const salt = randomBytes(256).toString('hex');
    const hashedPassword = createHmac('sha256', salt).update(password).digest('hex');

    const [user] = await db.insert(usersTable).values({
        email,
        firstname,
        lastname,
        salt,
        password: hashedPassword,
    }).returning({ id: usersTable.id });

    return res.status(201).json({ data: { userId: user.id } });
});

router.post('/login', async (req, res) => {             
    const validationResult = await loginPostRequestBodySchema.safeParseAsync(req.body);
    if(validationResult.error){
        return res.status(400).json({ error: validationResult.error.issues });
    }
    const { email, password } = validationResult.data;

    const existingUser = await getUserByEmail(email);
    if(!existingUser) {
        return res.status(400).json({ error: "Invalid email or password" });
    }
    const hashedInputPassword = createHmac('sha256', existingUser.salt).update(password).digest('hex');

    if(hashedInputPassword !== existingUser.password) {
        return res.status(400).json({ error: "Invalid password" });
    }

    const token = jwt.sign({ id: existingUser.id }, process.env.JWT_SECRET);
    return res.json({ token });
});

export default router;
