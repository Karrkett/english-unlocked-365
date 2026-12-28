"use client";
import { useSyncExternalStore } from "react";
const th: Record<string, string> = {
  Dashboard: "หน้าหลัก",
  "Lesson Library": "คลังบทเรียน",
  "Vocabulary Bank": "คลังคำศัพท์",
  "My Progress": "ผลการเรียน",
  "Visual Listening": "ฝึกฟังจากภาพ",
  "Sound Lab": "ห้องฝึกเสียง",
  Settings: "ตั้งค่า",
  Menu: "เมนู",
  Practice: "ฝึกทักษะ",
  "English learner": "ผู้เรียนภาษาอังกฤษ",
  "Open navigation": "เปิดเมนู",
  "Close menu": "ปิดเมนู",
  Notifications: "การแจ้งเตือน",
  "Today's practice": "แบบฝึกวันนี้",
  "Welcome back,": "ยินดีต้อนรับกลับมา",
  "Learning progress": "ความก้าวหน้าในการเรียน",
  "Let’s keep building your English, one day at a time.":
    "พัฒนาภาษาอังกฤษไปด้วยกันวันละนิด",
  "Your journey across all four levels.": "สรุปการเรียนทั้ง 4 ระดับ",
  "Today's lesson": "บทเรียนวันนี้",
  Day: "วันที่",
  "10 min": "10 นาที",
  "Continue Learning": "เรียนต่อ",
  "Learning streak": "เรียนต่อเนื่อง",
  day: "วัน",
  days: "วัน",
  "Course progress": "ความคืบหน้า",
  lessons: "บทเรียน",
  Vocabulary: "คำศัพท์",
  "words learned": "คำที่เรียนแล้ว",
  "Practice summary": "สรุปการฝึก",
  "Up next": "บทเรียนถัดไป",
  "View all": "ดูทั้งหมด",
  "Completed lessons": "บทเรียนที่เรียนจบ",
  "Completed scenes": "ฉากที่ฝึกจบ",
  "Average quiz score": "คะแนนเฉลี่ย",
  "Listening steps": "แบบฝึกฟังที่ผ่าน",
  "Speaking steps": "แบบฝึกพูดที่ผ่าน",
  "Saved / Difficult": "คำที่บันทึก / คำยาก",
  "Quiz scores": "คะแนนแบบทดสอบ",
  "Finish a quiz to see scores here.": "ทำแบบทดสอบให้จบเพื่อดูคะแนนที่นี่",
  "Cinematic Visual Listening": "ฝึกฟังภาษาอังกฤษจากฉากจำลอง",
  Name: "ชื่อ",
  "Save name": "บันทึกชื่อ",
  "Progress is stored on this device. The first visit includes example activity. Audio uses browser speech synthesis.":
    "ระบบบันทึกผลการเรียนไว้ในอุปกรณ์นี้ ครั้งแรกจะแสดงข้อมูลตัวอย่าง เสียงอ่านสร้างโดยเบราว์เซอร์",
  "Clear all activity, scores and saved words on this device?":
    "ลบประวัติการเรียน คะแนน และคำศัพท์ที่บันทึกไว้ทั้งหมดในอุปกรณ์นี้หรือไม่",
  "Reset progress and start Day 01": "ล้างผลการเรียนและเริ่มวันที่ 01",
  "Weekly activity": "กิจกรรมรายสัปดาห์",
  "Activity period": "ช่วงเวลา",
  "Last 7 days": "7 วันล่าสุด",
  "Previous 7": "7 วันก่อนหน้า",
  "Practice steps": "จำนวนขั้นที่ฝึก",
  "Listen to original scenes, uncover the dialogue and shadow each line.":
    "ฟังบทสนทนาในฉาก เปิดดูบทพูด แล้วฝึกพูดตามทีละประโยค",
  "Build your personal review deck. Pronunciation uses speech synthesis.":
    "เก็บคำศัพท์ไว้ทบทวนด้วยบัตรคำ กดฟังการออกเสียงจากระบบสังเคราะห์เสียง",
  "365 daily lessons across four levels.": "365 บทเรียนรายวัน แบ่งเป็น 4 ระดับ",
  "Search…": "ค้นหา…",
  Search: "ค้นหา",
  Category: "หมวดหมู่",
  "All levels": "ทุกระดับ",
  "All categories": "ทุกหมวดหมู่",
  "All difficulties": "ทุกระดับความยาก",
  Difficulty: "ระดับความยาก",
  "Word status": "สถานะคำศัพท์",
  All: "ทั้งหมด",
  Saved: "บันทึกแล้ว",
  Save: "บันทึก",
  Learned: "เรียนแล้ว",
  Difficult: "คำยาก",
  List: "รายการ",
  Flashcards: "บัตรคำ",
  "No matches. Try a different search or filter.":
    "ไม่พบผลลัพธ์ ลองเปลี่ยนคำค้นหาหรือตัวกรอง",
  Previous: "ก่อนหน้า",
  Next: "ถัดไป",
  "Reveal meaning": "ดูความหมาย",
  "Practice complete": "ฝึกเสร็จแล้ว",
  Continue: "ไปต่อ",
  "Hide transcript": "ซ่อนบทพูด",
  "Show transcript": "แสดงบทพูด",
  Back: "ย้อนกลับ",
  "Mark complete": "จบการฝึก",
  Score: "คะแนน",
  "Listening Foundation": "พื้นฐานการฟัง",
  "Real-life English": "ภาษาอังกฤษในชีวิตจริง",
  "Natural Speaking": "พูดอย่างเป็นธรรมชาติ",
  "Advanced Listening": "การฟังขั้นสูง",
  "Listen First": "ลองฟังก่อน",
  "See the Sounds": "สังเกตเสียง",
  "Understand the Meaning": "ทำความเข้าใจความหมาย",
  "Learn Vocabulary": "เรียนคำศัพท์",
  "Real Conversation": "บทสนทนาในชีวิตจริง",
  "Shadowing Practice": "ฝึกพูดตามเสียง",
  "Speaking Practice": "ฝึกพูดด้วยตัวเอง",
  "Mini Quiz": "แบบทดสอบสั้น ๆ",
  "Watch the Scene": "ชมฉากและฟัง",
  "Identify the Words": "จับคำที่ได้ยิน",
  "Guess the Meaning": "เดาความหมาย",
  "Reveal the Transcript": "เปิดดูบทพูด",
  "Connected Speech": "การเชื่อมเสียง",
  "Practice Pronunciation": "ฝึกออกเสียง",
  "Shadow the Dialogue": "พูดตามบทสนทนา",
  "Comprehension Quiz": "ทดสอบความเข้าใจ",
  "Daily Conversation": "บทสนทนาประจำวัน",
  "Business English": "ภาษาอังกฤษธุรกิจ",
  "Social English": "การเข้าสังคม",
  "Emotional English": "สื่อสารความรู้สึก",
  "Travel English": "ภาษาอังกฤษเพื่อการเดินทาง",
  "Movies and Storytelling": "ภาพยนตร์และการเล่าเรื่อง",
  "Casual Native Expressions": "สำนวนภาษาพูด",
  "One last coffee": "กาแฟแก้วสุดท้าย",
  "Before the pitch": "ก่อนนำเสนองาน",
  "An unexpected guest": "แขกที่ไม่คาดคิด",
  "A quiet moment": "ช่วงเวลาเงียบสงบ",
  "A tight connection": "ต่อเครื่องแบบฉิวเฉียด",
  "Beyond the pines": "อีกฟากของป่าสน",
  "Dinner plans": "แผนมื้อเย็น",
  "Sound Joining": "เชื่อมเสียง",
  "Word Stress": "เน้นพยางค์",
  "Sentence Stress": "เน้นคำในประโยค",
  "Melody & Intonation": "ทำนองและน้ำเสียง",
  "Hear separate words": "ฟังแบบแยกคำ",
  "Hear connected speech": "ฟังแบบเชื่อมเสียง",
  "Illustrative pitch contour": "เส้นระดับเสียงตัวอย่าง",
  Example: "ตัวอย่าง",
  "Next example": "ตัวอย่างถัดไป",
  "Play synthesized speech": "ฟังเสียงสังเคราะห์",
  Replay: "ฟังซ้ำ",
  Speed: "ความเร็ว",
  "Speech synthesis · illustrative waveform": "เสียงสังเคราะห์ · คลื่นเสียงจำลอง",
  "Speech synthesis unavailable": "อุปกรณ์นี้ไม่รองรับเสียงสังเคราะห์",
  "Speech unavailable. Check your English voice settings.":
    "เล่นเสียงไม่ได้ กรุณาตรวจการตั้งค่าเสียงภาษาอังกฤษ",
  Waiting: "รออนุญาตใช้ไมโครโฟน",
  "Stop recording": "หยุดอัดเสียง",
  "Microphone unavailable · Retry": "ใช้ไมโครโฟนไม่ได้ · ลองอีกครั้ง",
  "Record yourself": "อัดเสียงของคุณ",
  "Could not load or save local progress. Check browser storage.":
    "โหลดหรือบันทึกผลการเรียนไม่ได้ กรุณาตรวจพื้นที่จัดเก็บในเบราว์เซอร์",
  "Progress is temporary. Enable browser storage to save.":
    "ผลการเรียนจะอยู่ชั่วคราว กรุณาอนุญาตให้เบราว์เซอร์เก็บข้อมูล",
  "Loading your learning space…": "กำลังโหลดบทเรียน…",
  "Unable to display this activity": "แสดงกิจกรรมนี้ไม่ได้",
  "Return to the dashboard or try loading this activity again.":
    "กลับหน้าหลักหรือลองโหลดกิจกรรมนี้อีกครั้ง",
  "Try again": "ลองอีกครั้ง",
};
const key = "unlocked-language";
let language: "th" | "en" = "th";
if (typeof window !== "undefined") {
  try {
    if (localStorage.getItem(key) === "en") language = "en";
  } catch {}
}
function subscribe(refresh: () => void) {
  window.addEventListener(key, refresh);
  return () => window.removeEventListener(key, refresh);
}
const translate = (label: string) => th[label] ?? label;
const identity = (label: string) => label;
export function useLanguage() {
  const lang = useSyncExternalStore(
    subscribe,
    () => language,
    () => "th" as const,
  );
  return { lang, t: lang === "th" ? translate : identity };
}
export function LanguageSwitch() {
  const { lang } = useLanguage();
  return (
    <div className="languages" role="group" aria-label="ภาษา / Language">
      {(["th", "en"] as const).map((code) => (
        <button
          type="button"
          lang={code}
          key={code}
          aria-pressed={lang === code}
          onClick={() => {
            language = code;
            try {
              localStorage.setItem(key, code);
            } catch {}
            window.dispatchEvent(new Event(key));
          }}
        >
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  );
}
