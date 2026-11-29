// Para validação de nickname, avatarUrl e pronouns.
import { z } from 'zod';

const nullableTrimmed = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `${label} deve ter no máximo ${max} caracteres`)
    .transform((v) => (v === '' ? null : v))
    .nullable()
    .optional();

// Aceita URL http(s) ou uma imagem enviada pelo usuário (data URL já reduzida no front).
const avatarUrlSchema = z
  .string()
  .trim()
  .max(200_000, 'Imagem muito grande')
  .transform((v) => (v === '' ? null : v))
  .refine(
    (v) =>
      v === null ||
      (v.length <= 500 && /^https?:\/\/.+/i.test(v)) ||
      /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(v),
    'Informe uma URL válida ou envie uma imagem',
  )
  .nullable()
  .optional();

export const updateProfileSchema = z.object({
  nickname: nullableTrimmed(50, 'Apelido'),
  avatarUrl: avatarUrlSchema,
  pronouns: nullableTrimmed(40, 'Pronomes'),
});

export type UpdateProfileDto = z.infer<typeof updateProfileSchema>;
