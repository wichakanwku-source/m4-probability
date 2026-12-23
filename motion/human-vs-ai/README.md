# คลิป Motion Graphic: มนุษย์ VS AI ใครเขียนโปรแกรมเร็วกว่ากัน?

ทำตามบทความ https://relaxcraft-coding.macdev.online/articles/create-ai-motion-graphic
วิดีโอ: `output/promo.mp4` (1080x1920, 30 FPS, 44.2 วินาที)

- `script.txt` บทพากย์ 1 บรรทัดต่อ 1 ประโยค
- `audio/lines/00.wav …` เสียงพากย์ทีละประโยค (เปลี่ยนเป็นเสียงอื่นได้ ใช้ชื่อไฟล์เดิม)
- `build_audio.py` รวมเสียงพากย์ ดนตรี เสียงประกอบ และสร้าง `timeline.js`
- `scenes.js` ภาพและแอนิเมชันทุกฉาก ตัวจับเวลาอ้างอิงเสียงพากย์จริง
- `render.js` เรนเดอร์ด้วย Playwright + FFmpeg

    python build_audio.py      # ต้องมี numpy, soundfile
    node render.js preview     # ภาพตัวอย่าง 5 ภาพ
    node render.js             # output/promo.mp4

## สิทธิ์การใช้งาน
- เสียงพากย์: โมเดล Meta MMS-TTS (ไทย) สัญญา CC BY-NC 4.0 **ห้ามใช้เชิงพาณิชย์** หากจะใช้หารายได้ให้เปลี่ยนไฟล์ใน `audio/lines/`
- ดนตรีและเสียงประกอบสังเคราะห์ใน `build_audio.py`
- ฟอนต์ Kanit และ JetBrains Mono: SIL OFL
