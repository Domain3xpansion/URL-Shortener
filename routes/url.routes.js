import express from 'express';
import { shortPostRequestBodySchema } from '../validation/request.validation.js';
import { nanoid } from 'nanoid';
import { db } from '../db/index.js';
import { urlsTable } from '../models/index.js';
import { authMiddleware } from '../middlewares/auth.middleware.js';
import { eq } from 'drizzle-orm';


const router = express.Router();

router.post('/short', authMiddleware, async function (req, res){
  const validationResult = await shortPostRequestBodySchema.safeParseAsync(req.body);
  if(validationResult.error){
    return res.status(400).json({ error: validationResult.error });
  }
  const { url, code } = validationResult.data;
  const shortCode = code ?? nanoid(7);

  const [result] = await db.insert(urlsTable)
    .values({
      shortCode,
      targetURL: url,
      userId: req.user.id,
    })
    .returning({
      id: urlsTable.id,
      shortCode: urlsTable.shortCode,
      targetURL: urlsTable.targetURL,
    });

  return res.status(201).json({id: result.id, shortCode: result.shortCode, targetURL: result.targetURL});
});

router.get('/codes', authMiddleware, async function (req, res) {
  const codes = await db
    .select()
    .from(urlsTable)
    .where(eq(urlsTable.userId, req.user.id));

  return res.json({ codes });
});

router.get('/:shortCode', async function (req, res) {
  const code = req.params.shortCode;
  const [result] = await db
    .select({
      targetURL: urlsTable.targetURL,
    })
    .from(urlsTable)
    .where(eq(urlsTable.shortCode, code));
  if(!result){
    return res.status(404).json({ error: 'Invalid URL' });
  }

  return res.redirect(result.targetURL);
});

export default router