import course from "./course.json";
export const levels = [
  "Listening Foundation",
  "Real-life English",
  "Natural Speaking",
  "Advanced Listening",
];
const samples = `What are you up to?|ทำอะไรอยู่เหรอ|wuh-duh-yuh UP to|เสียง t ใน what แตะลิ้นเร็วคล้าย ด แล้วรวบ are you เป็น เออะเยอะ|ใช้ถามแผนแบบกันเอง ลองเติม tonight เพื่อชวนคุยเรื่องคืนนี้|Just wrapping up a proposal. Why?|wrap up|ปิดงานให้เสร็จ|Let's wrap up by five.|What are you doing later?
I didn't catch that.|เมื่อกี้ฟังไม่ทัน|I DID-nt KATCH that|ปิดเสียง t ใน didn’t ไว้ก่อนออกเสียง k ของ catch ไม่ต้องเพิ่มสระ|ใช้ขอให้พูดซ้ำอย่างสุภาพ เติม Sorry ไว้ข้างหน้าได้|I said the venue's changed.|venue|สถานที่จัดงาน|The venue can accommodate eighty guests.|Could you run that by me again?
It slipped my mind.|ฉันลืมไปสนิทเลย|it SLIPT my MIND|ลงท้าย slipped ด้วยเสียง t เบา ๆ แล้วปิดริมฝีปากเพื่อออกเสียง m ทันที|ใช้ยอมรับว่าลืมโดยไม่ได้ตั้งใจ ควรเสนอวิธีแก้ไขต่อด้วย|No worries. The deadline's been extended.|extend|ขยายเวลา|They extended the deadline by a week.|It completely escaped me.
I'm looking forward to it.|ฉันตั้งตารอเลย|I'm LOOK-ing FOR-werd tuh-wit|ลดเสียง to แล้วเชื่อมเข้ากับ it ด้วยเสียงคล้าย ว|ใช้บอกความรู้สึกดีต่อแผนในอนาคต ถ้าตามด้วยกริยาให้เติม ing|Same here. The itinerary looks incredible.|itinerary|กำหนดการเดินทาง|Our itinerary includes a coastal hike.|I can't wait.
That makes sense.|ฟังดูมีเหตุผลนะ|that mayk SENSE|เสียง s ท้าย makes ต่อกับ s ต้น sense เป็นเสียงยาวครั้งเดียว|ใช้เมื่อเข้าใจเหตุผลแล้ว แม้ยังไม่ได้ตัดสินใจเห็นด้วย|Great. Shall we revise the estimate?|revise|แก้ไขปรับปรุง|We revised the budget after the meeting.|I see your point.
I'm not really into that.|ฉันไม่ค่อยชอบแนวนั้น|I'm not REE-lee IN-tuh THAT|เชื่อม really กับ into ด้วยเสียง ย เบา ๆ ระหว่างสระ|ใช้ปฏิเสธอย่างนุ่มนวล คำว่า really ช่วยลดความตรงของคำปฏิเสธ|Fair enough. How about a low-key dinner instead?|low-key|เรียบง่ายไม่หวือหวา|We kept the celebration low-key.|It's not my thing.
What do you mean by that?|ที่พูดแบบนั้นหมายความว่ายังไง|wuh-duh-yuh MEAN by THAT|รวบ do you เป็น เดอะเยอะ แล้วเน้น mean เพื่อถามความหมาย|ใช้น้ำเสียงนุ่มเพื่อขอคำอธิบาย ถ้ากดเสียงที่ that อาจฟังเหมือนท้าทาย|I mean the timeline seems unrealistic.|unrealistic|ไม่สอดคล้องกับความเป็นจริง|Their expectations were unrealistic.|Could you elaborate?
I was about to leave.|ฉันกำลังจะออกไปพอดี|I wuh-zuh-BOUT tuh LEAVE|เชื่อมเสียง z ท้าย was เข้ากับสระแรกของ about และลด to เป็น เทอะ|ใช้เล่าว่ากำลังจะทำบางอย่างในอดีต มักมีเหตุการณ์อื่นเข้ามาแทรก|Perfect timing. Could you drop this off on your way?|drop off|แวะส่ง|Could you drop off the parcel before noon?|I was just heading out.
It's not a big deal.|มันไม่ใช่เรื่องใหญ่อะไร|its NAH-duh big DEAL|เมื่อพูดแบบอเมริกัน t ใน not a แตะลิ้นสั้นคล้าย ด|ใช้ปลอบให้คลายกังวล ระวังอย่าใช้ลดความสำคัญของความรู้สึกคนอื่น|Thanks for being so understanding.|understanding|เห็นอกเห็นใจ|My manager was surprisingly understanding.|Don't sweat it.
I couldn't agree more.|ฉันเห็นด้วยอย่างยิ่ง|I COOD-nt uh-GREE MORE|เชื่อม t ท้าย couldn’t เข้ากับเสียง เออะ ต้น agree|แม้มีรูปปฏิเสธ แต่หมายถึงเห็นด้วยมากจนมากกว่านี้ไม่ได้แล้ว|Then let's put the proposal to a vote.|proposal|ข้อเสนออย่างเป็นทางการ|The board approved our proposal.|You took the words right out of my mouth.`;
const topics = `schedule ตารางเวลา
budget งบประมาณ
agenda ระเบียบวาระ
contract สัญญา
layout การจัดวาง
forecast การคาดการณ์
campaign แคมเปญ
strategy กลยุทธ์
policy นโยบาย
framework กรอบการทำงาน
allocation การจัดสรร
brief เอกสารสรุปงาน
partnership ความร่วมมือ
launch การเปิดตัว
transition การเปลี่ยนผ่าน
expansion การขยายกิจการ
merger การควบรวมกิจการ
restructuring การปรับโครงสร้าง
acquisition การเข้าซื้อกิจการ`.split("\n");
const opening = samples.split("\n").map((row) => {
  const [line, thai, sound, join, note, reply, word, meaning, example, alt] =
    row.split("|");
  return { line, thai, sound, join, note, reply, word, meaning, example, alt };
});
export const lessons = [...opening, ...course].map((lesson, id) => ({
  ...lesson,
  id,
  category: levels[Math.floor(id / 92)],
}));
export const scenes =
  `Daily Conversation|One last coffee|B1|เพื่อนสองคนที่ร้านกาแฟก่อนปิดร้าน|Can we squeeze in one more coffee?|ยังพอมีเวลาดื่มกาแฟอีกแก้วไหม|Only if we get it to go.|ได้ถ้าสั่งกลับบ้านนะ|squeeze in|หาเวลาแทรก|I can squeeze in a call.|squeeze‿in|ต้องสั่งแบบไหน|กลับบ้าน|นั่งที่ร้าน
Business English|Before the pitch|B2|ทีมงานเตรียมนำเสนอในออฟฟิศ|Should we push back the pitch?|เราควรเลื่อนการนำเสนอไหม|No, the client's already on the way.|ไม่ ลูกค้ากำลังมาแล้ว|push back|เลื่อนออกไป|Can we push back lunch?|client's‿already|ลูกค้าอยู่ไหน|ระหว่างทาง|ที่บ้าน
Social English|An unexpected guest|B1|หน้าโต๊ะลงทะเบียนงานเลี้ยง|Mind if I tag along?|ขอตามไปด้วยได้ไหม|Sure, I'll put you on the list.|ได้ จะเพิ่มชื่อให้|tag along|ติดสอยห้อยตาม|My cousin wants to tag along.|mind‿if|จะเพิ่มอะไร|ชื่อแขก|ค่าเข้างาน
Emotional English|A quiet moment|B2|สองเพื่อนสนิทริมทะเลสาบ|I can't shake off this feeling.|ฉันสลัดความรู้สึกนี้ไม่ออก|Take your time. I'm here.|ไม่ต้องรีบนะ ฉันอยู่ตรงนี้|shake off|สลัดออกไป|I can't shake off the anxiety.|shake‿off|คนตอบแสดงอะไร|ให้กำลังใจ|เร่งให้รีบ
Travel English|A tight connection|B1|ผู้โดยสารถามเรื่องเที่ยวบิน|Will we make our connection?|เราจะต่อเครื่องทันไหม|Just barely. They've moved the gate.|ฉิวเฉียดเลย เขาเปลี่ยนประตูขึ้นเครื่อง|barely|อย่างฉิวเฉียด|We barely made it.|make‿our|อะไรเปลี่ยนไป|ประตูขึ้นเครื่อง|สายการบิน
Movies and Storytelling|Beyond the pines|C1|นักเดินทางพบเบาะแสกลางป่า|The footprints trail off here.|รอยเท้าค่อย ๆ หายไปตรงนี้|Then somebody doubled back.|งั้นมีคนย้อนทางเดิม|double back|ย้อนทางเดิม|We had to double back.|trail‿off|ผู้พูดคิดว่าเกิดอะไรขึ้น|มีคนย้อนกลับ|มีคนปีนต้นไม้
Casual Native Expressions|Dinner plans|B2|เพื่อนคุยกันที่ร้านอาหาร|Can we play it by ear tonight?|คืนนี้ค่อยดูสถานการณ์กันได้ไหม|Sure, no need to lock anything in.|ได้ ไม่ต้องกำหนดอะไรตายตัว|play it by ear|ปรับแผนตามสถานการณ์|Let's play it by ear.|play‿it|ทั้งคู่ตกลงอย่างไร|รอดูสถานการณ์|จองโต๊ะทันที`
    .split("\n")
    .map((row, i) => {
      const [
        category,
        title,
        level,
        context,
        line,
        thai,
        reply,
        translation,
        word,
        meaning,
        example,
        link,
        q,
        right,
        wrong,
      ] = row.split("|");
      return {
        category,
        title,
        level,
        context,
        line,
        thai,
        reply,
        translation,
        word,
        meaning,
        example,
        link,
        q,
        right,
        wrong,
        id: 365 + i,
      };
    });
const extraWords = topics.map((row) => {
  const [word, meaning] = row.split(" ");
  return {
    word,
    meaning,
    example: "We discussed the " + word + " at length.",
    category: "Business English",
    id: -1,
    line: "",
    thai: "",
    reply: "",
    note: "",
    alt: "",
    join: "",
    sound: "",
  };
});
export const words = [...lessons, ...scenes, ...extraWords].filter(
  (v, i, a) => a.findIndex((x) => x.word === v.word) === i,
);
