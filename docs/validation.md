# Forms and validation (React Hook Form + Zod)

Every form on the site — and every API route that accepts data — validates with a **Zod schema in `lib/validation/`**. The same schema runs in the browser (through React Hook Form's `zodResolver`) and on the server (`schema.safeParse` in the route handler), so the two can never disagree.

```
lib/validation/
  lead.js       leadSchema (the contact form), leadRecordSchema (what /api/lead accepts), leadDefaults
  content.js    postSchema, projectSchema, serviceSchema, contentSchema — the shapes of content/*.js
scripts/
  check-content.mjs   validates content/*.js against contentSchema  →  npm run check
```

## The pattern (see `app/contact/LeadForm.js`)

```js
const { register, handleSubmit, formState: { errors, isSubmitting } } =
  useForm({ resolver: zodResolver(leadSchema), defaultValues: leadDefaults, mode: 'onBlur' });

<label className={`field${errors.email ? ' is-invalid' : ''}`}>
  Email
  <input {...register('email')} type="email" aria-invalid={!!errors.email} />
  {errors.email && <span className="field-error" role="alert">{errors.email.message}</span>}
</label>
```

- `mode: 'onBlur'` validates a field when the user leaves it, then re-validates on change — calm, not nagging.
- Error copy lives in the schema (`.min(2, 'Please tell us your name')`), so the API returns the same wording.
- Styles for `.field`, `.is-invalid`, `.field-error`, `.btn-submit`, `.form-ok`, `.form-fail` are in `styles/components/_forms.scss`.
- The form carries a honeypot field (`company`); the route drops any submission that fills it.

## Server side (`app/api/lead/route.js`)

```js
const parsed = leadRecordSchema.safeParse(body);
if (!parsed.success) return Response.json({ ok: false, issues: parsed.error.flatten().fieldErrors }, { status: 422 });
```

Use the same shape in every future route: parse → 422 with `fieldErrors` on failure → act on `parsed.data` on success.

## Content schemas — the groundwork for the admin

`lib/validation/content.js` describes a post, a project and a service exactly as `content/*.js` and `sanity/schemas/*` define them, with the editorial rules baked in (slug format, image paths under `/images/`, excerpt length, dates as `YYYY-MM-DD`, prices phrased as "from"/"starting at", exactly four palette swatches, the three post block types).

Run `npm run check` to validate the current content files. The rules are intentionally opinionated; if a legitimate record fails, loosen the rule in the schema rather than the record. Once it passes cleanly, add `"prebuild": "npm run check"` to `package.json` so a bad record can never ship.

When the admin is built, these same schemas become the form resolvers for "New post", "Edit project" and "Edit service", and the validators on the routes that save them.
