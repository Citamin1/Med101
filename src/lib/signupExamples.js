import { useEffect, useState } from 'react';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebase';

// The grey example text in the signup boxes. Admins can change it.
export const DEFAULT_EXAMPLES = { name: 'e.g. Sanjana', username: '@dr_sanjana', email: 'e.g. sanjana@gmail.com' };
const ref = () => doc(db, 'config', 'signupExamples');

// Falls back to the defaults if nothing is saved or the read fails.
export async function loadSignupExamples() {
  try {
    const data = (await getDoc(ref())).data() || {};
    return Object.fromEntries(Object.entries(DEFAULT_EXAMPLES).map(([k, v]) => [k, data[k] || v]));
  } catch {
    return DEFAULT_EXAMPLES;
  }
}

export const saveSignupExamples = (values) => setDoc(ref(), values);

export function useSignupExamples() {
  const [examples, setExamples] = useState(DEFAULT_EXAMPLES);
  useEffect(() => {
    let cancelled = false;
    loadSignupExamples().then((v) => { if (!cancelled) setExamples(v); });
    return () => { cancelled = true; };
  }, []);
  return examples;
}
