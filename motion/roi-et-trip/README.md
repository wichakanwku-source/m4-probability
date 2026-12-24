# วารสารทัศนศึกษาร้อยเอ็ด (น้องทุเรียน & น้องหอมแดง)

วิดีโอ: `output/promo.mp4` (1080x1920, 30 FPS, 93.9 วินาที)

- `script.txt` ฉาก|ผู้พูด|คำบรรยาย|คำอ่าน
- `audio/lines/` เสียงพากย์ทีละประโยค เปลี่ยนเป็นเสียงอัดจริงได้โดยใช้ชื่อไฟล์เดิม
- `photos/` ช่องใส่ภาพจริง

    python build_audio.py      # numpy, soundfile, ffmpeg ที่มี rubberband
    node render.js preview
    node render.js
    node pages.js              # วารสารภาพ 8 หน้า + PDF + ตัวละครพื้นใส

เสียงพากย์จาก Meta MMS-TTS (CC BY-NC 4.0 ห้ามใช้เชิงพาณิชย์) ดนตรีสังเคราะห์ในโปรเจกต์ ฟอนต์ Kanit (SIL OFL)
