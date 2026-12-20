import { NextResponse } from 'next/server';
import { createServerClient, isSupabaseConfigured } from '@/lib/supabase';
import { insertAdaptive } from '@/lib/preorder-insert';
import { getEmailSettings, isEmailConfigured, sendEmail } from '@/lib/email';
import { buildNewPreorderEmail, tunisDay, type PreorderRow } from '@/lib/preorder-report';
import fs from 'fs';
import path from 'path';

// Official price per board in DT (also the default of unit_price_dt in supabase_schema.sql)
const UNIT_PRICE_DT = 70;

// Anti-spam (same idea as the contact form): a hidden "website" field people never see, and a minimum time
// between showing the form and sending it. Bots get a fake success so they do not retry. Nothing is saved
// and no email goes out for them.
const MIN_FILL_MS = 1500;
const clean = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);
const isEmail = (s: string) => /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/.test(s);
// same choices as PRICE_OPTIONS on the pre-order page
const PRICES = ['80 DT', '95 DT', '110 DT', '130 DT', '150 DT'];

/**
 * Emails the owner about a new pre-order. Returns a short status code (no secrets, no details)
 * that the API response includes as `ownerEmail`, so a test order shows whether the email went out:
 * sent | off (switched off in Supabase) | not_configured (RESEND_API_KEY missing) | failed | error
 */
async function notifyOwner(record: PreorderRow): Promise<string> {
  if (!isEmailConfigured) return 'not_configured';
  try {
    const supabase = isSupabaseConfigured ? createServerClient() : null;
    const settings = await getEmailSettings(supabase);
    if (!settings.notify_each_preorder) return 'off';

    // How many pre-orders so far today (Tunis time), this one included
    let todaySoFar = 1;
    if (supabase) {
      const { data } = await supabase
        .from('preorders')
        .select('created_at')
        .gte('created_at', new Date(Date.now() - 36 * 3600000).toISOString());
      const today = tunisDay(new Date());
      if (data) todaySoFar = Math.max(1, data.filter((r) => tunisDay(new Date(r.created_at)) === today).length);
    }

    const mail = buildNewPreorderEmail(record, todaySoFar);
    const res = await sendEmail({ to: settings.send_to, ...mail });
    if (!res.sent) console.error('Pre-order email not sent:', res.error);
    return res.sent ? 'sent' : 'failed';
  } catch (e) {
    console.error('Pre-order email error:', e);
    return 'error';
  }
}

export async function POST(request: Request) {
  try {
    let body: Record<string, unknown>;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
    }

    // Bots: pretend it worked (hidden field filled, or no start time at all)
    const startedAt = Number(body.startedAt) || 0;
    if (clean(body.website, 200) || !startedAt) {
      return NextResponse.json({ success: true, actualPrice: '70 DT', quantity: 1, message: 'Pre-order recorded successfully.' });
    }
    // Sent very fast (browser autofill can do it): a real person may be behind it, so never drop it silently.
    // Ask them to send again; the form keeps everything they typed.
    if (Date.now() - startedAt < MIN_FILL_MS) {
      return NextResponse.json({ error: 'That was fast! Please check your details and press the button again.', retry: true }, { status: 429 });
    }

    // Lengths are capped so nobody can store huge texts
    const firstName = clean(body.firstName, 60);
    const familyName = clean(body.familyName, 60);
    const email = clean(body.email, 120).toLowerCase();
    const phone = clean(body.phone, 30);
    const isStudent = Boolean(body.isStudent);
    const college = clean(body.college, 120);
    const offeredPrice = PRICES.includes(String(body.offeredPrice)) ? String(body.offeredPrice) : '80 DT';
    const ageNum = Math.floor(Number(body.age)) || 0;
    const age = ageNum >= 5 && ageNum <= 120 ? ageNum : 0;

    if (!firstName || !familyName || !email || !phone) {
      return NextResponse.json(
        { error: 'Please provide all required fields (first name, family name, email, phone).' },
        { status: 400 }
      );
    }
    if (!isEmail(email)) {
      return NextResponse.json({ error: 'Please enter a valid email address.' }, { status: 400 });
    }
    if (!/^[+0-9 ()\-.]{6,30}$/.test(phone)) {
      return NextResponse.json({ error: 'Please enter a valid phone number.' }, { status: 400 });
    }

    const newRecord: any = {
      first_name: firstName,
      family_name: familyName,
      age,
      email,
      phone,
      is_student: isStudent,
      college: isStudent ? college : '',
      quantity: Math.min(10, Math.max(1, Math.floor(Number(body.quantity)) || 1)),
      offered_price: offeredPrice,
      offered_price_dt: Number.parseFloat(offeredPrice.replace(/[^0-9.]/g, '')) || null, // desired price per board
      unit_price_dt: UNIT_PRICE_DT, // official price per board; totals and payment % are computed in Supabase
      actual_price: '70 DT',
      status: 'pending',
      created_at: new Date().toISOString(),
    };

    // The row that goes to Supabase matches the current table (supabase_schema.sql): numeric prices only.
    const { offered_price, actual_price, ...supabaseRecord } = newRecord;

    let supabaseSaved = false;
    let supabaseError: string | null = null;

    // 1. Save to Supabase if configured. insertAdaptive() copes with a table that differs from what we expect
    //    (missing column -> value kept in `notes`; old required text price columns -> filled in automatically).
    if (isSupabaseConfigured) {
      const supabase = createServerClient();
      const result = await insertAdaptive(
        async (row) => {
          const { error } = await supabase.from('preorders').insert([row]);
          return { error };
        },
        supabaseRecord,
        { offered_price, actual_price } // only used if the table still has the old required text columns
      );
      supabaseSaved = result.saved;
      if (result.saved && result.movedToNotes.length) {
        supabaseError = `Saved, but the table has no column for: ${result.movedToNotes.map((m) => m.split(':')[0]).join(', ')} (kept in "notes"). Run supabase_schema.sql.`;
        console.warn('Supabase: ' + supabaseError);
      } else if (!result.saved) {
        supabaseError = result.error;
        console.error('Supabase insert FAILED (order kept in data/preorders.json):', result.error);
      }
    }

    // 2. Always persist to local data backup so no customer data is ever lost
    try {
      const dataDir = path.join(process.cwd(), 'data');
      if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
      }
      const filePath = path.join(dataDir, 'preorders.json');
      let existingList: any[] = [];
      if (fs.existsSync(filePath)) {
        try {
          existingList = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        } catch {
          existingList = [];
        }
      }
      existingList.push({ id: `local_${Date.now()}`, ...newRecord, supabase_saved: supabaseSaved });
      fs.writeFileSync(filePath, JSON.stringify(existingList, null, 2), 'utf8');
    } catch (fsErr) {
      console.warn('Local backup write error:', fsErr);
    }

    // 3. Email the owner so they can call the customer (switch: email_settings.notify_each_preorder in Supabase).
    //    Never blocks or breaks the order: any failure is only logged.
    const ownerEmail = await notifyOwner(supabaseRecord);
    if (!supabaseSaved || supabaseError || ownerEmail !== 'sent') {
      console.warn('Pre-order saved with notes:', { supabaseSaved, supabaseError, ownerEmail });
    }

    return NextResponse.json({
      success: true,
      actualPrice: '70 DT',
      quantity: newRecord.quantity,
      // internal details (database errors, email status) stay in the server logs, not in the answer
      message: 'Pre-order recorded successfully.',
    });
  } catch (err: any) {
    console.error('Pre-order API error:', err);
    return NextResponse.json(
      { error: 'Failed to process pre-order. Please try again or email us.' },
      { status: 500 }
    );
  }
}
