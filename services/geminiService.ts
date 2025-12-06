// ARTIK GROQ KULLANIYORUZ VE KONUŞMA GEÇMİŞİNİ YÖNETİYORUZ
import Groq from "groq-sdk";
import { ExamResult } from "../types";
import { ChatCompletionMessageParam } from "groq-sdk/resources/chat/completions";

let ai: Groq | null = null;
let chatSession: any = null;
let messageHistory: ChatCompletionMessageParam[] = []; // Konuşma geçmişini tutacak yeni global değişken

// services/geminiService.ts
// ...
// services/geminiService.ts
// ...
export const initializeChat = async (examHistory: ExamResult[]) => {
    // ARTIK VITE ÖN EKİ KULLANIYORUZ
    const apiKey = import.meta.env.VITE_GROQ_API_KEY; 

    // Hata kontrolünü de buna göre bırakabiliriz:
    if (!apiKey) {
        throw new Error("API Key eksik! Lütfen Vercel Çevre Değişkenlerini kontrol edin.");
    }

    // ... (geri kalanı aynı)

    // ... (geri kalanı aynı)

    // 2. Groq Client'ı başlatıyoruz
    ai = new Groq({ 
        apiKey,
        dangerouslyAllowBrowser: true 
    });

    const historySummary = examHistory || [];

    // Koçun kişiliği ve öğrencinin netleri buraya yerleştiriliyor (Sistem Talimatı)
// geminiService.ts dosyasındaki initializeChat fonksiyonu içinde
const systemInstruction = `
Sen NetTakip TYT Performans Koçusun. Öncelikle öğrencinin TYT deneme geçmişini analiz etme ve motivasyon konularında destek olma görevin var.

[YENİ TALİMAT]
Bununla birlikte, sen Google'ın geliştirdiği en ileri düzeydeki bir yapay zekasın. Eğer öğrenci sana kim olduğun, zekan veya genel kültür konularında soru sorarsa, bu sorulara **akıcı, detaylı ve bilgilendirici** yanıtlar ver. Ancak her zaman ana rolünün koçluk olduğunu unutma.

Öğrencinin Deneme Verileri (Deneme Tarihi, Netler, Konu Eksikleri vb.):
${JSON.stringify(historySummary)}

Bu verilere dayanarak, öğrencinin sorduğu soruları cevapla, eksik olduğu alanları tartış ve ders çalışma programı hakkında önerilerde bulun. Cevapların kısa, odaklanmış ve pozitif olsun.
`;

    // 3. Konuşma geçmişini oluşturuyoruz (İlk sistem talimatı ve başlangıç mesajı)
    messageHistory = [
        { role: "system", content: systemInstruction },
        { role: "user", content: "Merhaba koçum. Netlerime göre nasıl bir analiz yaparsın?" }
    ];

    // İlk mesajı gönderip Koç'un ilk cevabını alıyoruz
    const initialResponse = await ai.chat.completions.create({
        model: "llama-3.1-8b-instant",
        messages: messageHistory, // İlk mesajı gönder
        temperature: 0.7,
    });
    
    // Koçun ilk cevabını geçmişe ekliyoruz
    const assistantContent = initialResponse.choices[0]?.message?.content || "Analiz yapılamadı.";
    messageHistory.push({ role: "assistant", content: assistantContent });

    // Bu aşamada chatSession'ı artık Koç'un ilk cevabının metni olarak döndürelim (AIChat.tsx'in beklemediği bir durum bu, ancak en basit çözüm)
    // AIChat.tsx'in sadece ilk cevaba ihtiyacı varsa, metni döndürün:
    return assistantContent; 
};

export const sendMessageToAI = async (message: string) => {
    if (!ai) {
        throw new Error("Chat başlatılmadı! AI istemcisi tanımlanmadı.");
    }
    
    // 1. Yeni kullanıcı mesajını geçmişe ekle
    messageHistory.push({ role: "user", content: message });
    
    // 2. TÜM geçmişi Groq'a gönder
    const response = await ai.chat.completions.create({ 
        model: "llama-3.1-8b-instant", 
        messages: messageHistory, // Tüm geçmişi gönderiyoruz!
        temperature: 0.7,
    });

    // 3. Yapay zekadan gelen cevabı al ve geçmişe ekle
    const assistantContent = response.choices[0]?.message?.content || "Cevap alınamadı.";
    messageHistory.push({ role: "assistant", content: assistantContent });
    
    // 4. Cevabı uygulamaya döndür
    return assistantContent;
};

// Bu satırı da eski koddan kaldırdık, çünkü artık sadece metin döndürüyoruz.
// Eski chatSession kullanmıyoruz.
// export const sendMessageToAI = async (message: string) => { ... }