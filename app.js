/**
 * Kozmo'yu Eğit! - Oyun Mantığı ve YZ Algoritması
 * Yazar: Antigravity (EdTech Uzmanı & Oyun Tasarımcısı)
 */

// ==========================================
// 1. SES SENTEZLEYİCİ (Web Audio API)
// ==========================================
const SfxEngine = {
    ctx: null,
    muted: false,

    init() {
        if (this.ctx) return;
        try {
            // Tarayıcı güvenlik kuralları gereği etkileşimle başlatılır
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
        } catch (e) {
            console.warn("Web Audio API desteklenmiyor.", e);
        }
    },

    play(type) {
        this.init();
        if (this.muted || !this.ctx) return;
        
        // AudioContext kilitliyse aç
        if (this.ctx.state === 'suspended') {
            this.ctx.resume();
        }

        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.connect(gain);
        gain.connect(this.ctx.destination);

        const now = this.ctx.currentTime;

        switch(type) {
            case 'scan': // Lazer tarama sesi (Frekans yukarı kayar)
                osc.type = 'sine';
                osc.frequency.setValueAtTime(400, now);
                osc.frequency.exponentialRampToValueAtTime(1000, now + 0.2);
                gain.gain.setValueAtTime(0.15, now);
                gain.gain.linearRampToValueAtTime(0.01, now + 0.2);
                osc.start(now);
                osc.stop(now + 0.2);
                break;

            case 'train': // Bilgi işlem/eğitme sesi (Hızlı biplemeler)
                osc.type = 'square';
                osc.frequency.setValueAtTime(800, now);
                gain.gain.setValueAtTime(0.08, now);
                gain.gain.linearRampToValueAtTime(0.01, now + 0.1);
                osc.start(now);
                osc.stop(now + 0.1);
                break;

            case 'success': // Başarı melodisi (Arpej)
                const notes = [261.63, 329.63, 392.00, 523.25]; // C4, E4, G4, C5
                notes.forEach((freq, index) => {
                    const noteOsc = this.ctx.createOscillator();
                    const noteGain = this.ctx.createGain();
                    noteOsc.connect(noteGain);
                    noteGain.connect(this.ctx.destination);
                    
                    noteOsc.type = 'sine';
                    noteOsc.frequency.setValueAtTime(freq, now + index * 0.08);
                    
                    noteGain.gain.setValueAtTime(0.12, now + index * 0.08);
                    noteGain.gain.linearRampToValueAtTime(0.01, now + index * 0.08 + 0.25);
                    
                    noteOsc.start(now + index * 0.08);
                    noteOsc.stop(now + index * 0.08 + 0.25);
                });
                break;

            case 'error': // Hata/Yanılma sesi (Düşük frekans testere dişli ses)
                osc.type = 'sawtooth';
                osc.frequency.setValueAtTime(180, now);
                osc.frequency.linearRampToValueAtTime(90, now + 0.4);
                gain.gain.setValueAtTime(0.2, now);
                gain.gain.linearRampToValueAtTime(0.01, now + 0.4);
                osc.start(now);
                osc.stop(now + 0.4);
                break;

            case 'click': // Buton tık sesi
                osc.type = 'sine';
                osc.frequency.setValueAtTime(600, now);
                gain.gain.setValueAtTime(0.1, now);
                gain.gain.linearRampToValueAtTime(0.01, now + 0.05);
                osc.start(now);
                osc.stop(now + 0.05);
                break;
        }
    }
};

// ==========================================
// 2. VERİ TANIMLAMALARI VE SEVİYELER
// ==========================================
// Nesnelerimizin özellikleri (Esneklik 1-10, Nem 1-10)
const GameData = {
    // Seviye 1: Sadece 2 eğitim verisi. 
    // Amaç: Kozmo'yu çok az veriyle eğitmenin hata payını göstermek.
    level1: {
        trainingPool: [
            { id: 'l1-t1', name: 'Muz Kabuğu', emoji: '🍌', flex: 7, moist: 8, color: 'sari', type: 'organic' },
            { id: 'l1-t2', name: 'Plastik Şişe', emoji: '🥤', flex: 8, moist: 1, color: 'mavi', type: 'plastic' }
        ],
        testPool: [
            { id: 'l1-test1', name: 'Kurumuş Ağaç Dalı', emoji: '🌿', flex: 1, moist: 1, color: 'kahve', type: 'organic' },
            { id: 'l1-test2', name: 'Islak Naylon Poşet', emoji: '🛍️', flex: 9, moist: 10, color: 'yesil', type: 'plastic' },
            { id: 'l1-test3', name: 'Islak Diş Fırçası', emoji: '🪥', flex: 5, moist: 7, color: 'mavi', type: 'plastic' },
            { id: 'l1-test4', name: 'Kurumuş Sonbahar Yaprağı', emoji: '🍂', flex: 5, moist: 3, color: 'turuncu', type: 'organic' },
            { id: 'l1-test5', name: 'Elma Çöpü', emoji: '🍎', flex: 3, moist: 9, color: 'kirmizi', type: 'organic' }
        ],
        requiredTrainingCount: 2
    },
    // Seviye 2: Zengin ve dengeli veri. 
    // Amaç: Yeterli miktarda veriyle doğru bir karar sınırı oluşturabilmek.
    level2: {
        trainingPool: [
            // Organikler
            { id: 'l2-t1', name: 'Muz Kabuğu', emoji: '🍌', flex: 7, moist: 8, color: 'sari', type: 'organic' },
            { id: 'l2-t2', name: 'Domates Artığı', emoji: '🍅', flex: 4, moist: 10, color: 'kirmizi', type: 'organic' },
            { id: 'l2-t3', name: 'Sonbahar Yaprağı', emoji: '🍁', flex: 5, moist: 4, color: 'turuncu', type: 'organic' },
            { id: 'l2-t4', name: 'Ekmek Kırıntısı', emoji: '🍞', flex: 3, moist: 3, color: 'kahve', type: 'organic' },
            { id: 'l2-t5', name: 'Çay Poşeti', emoji: '🍵', flex: 5, moist: 7, color: 'yesil', type: 'organic' },
            // Plastikler
            { id: 'l2-t6', name: 'Plastik Şişe', emoji: '🥤', flex: 8, moist: 1, color: 'mavi', type: 'plastic' },
            { id: 'l2-t7', name: 'Plastik Bardak', emoji: '🥛', flex: 9, moist: 1, color: 'mavi', type: 'plastic' },
            { id: 'l2-t8', name: 'Naylon Poşet', emoji: '🛍️', flex: 10, moist: 2, color: 'yesil', type: 'plastic' },
            { id: 'l2-t9', name: 'Plastik Çatal', emoji: '🍴', flex: 2, moist: 1, color: 'beyaz', type: 'plastic' },
            { id: 'l2-t10', name: 'Kırık Plastik Cetvel', emoji: '📐', flex: 3, moist: 1, color: 'sari', type: 'plastic' }
        ],
        testPool: [
            { id: 'l2-test1', name: 'Elma Çöpü', emoji: '🍎', flex: 3, moist: 9, color: 'kirmizi', type: 'organic' },
            { id: 'l2-test2', name: 'Plastik Oyuncak', emoji: '🧸', flex: 3, moist: 1, color: 'kirmizi', type: 'plastic' },
            { id: 'l2-test3', name: 'Taze Marul', emoji: '🥬', flex: 6, moist: 9, color: 'yesil', type: 'organic' },
            { id: 'l2-test4', name: 'Boş Şampuan Kutusu', emoji: '🧴', flex: 7, moist: 1, color: 'mavi', type: 'plastic' },
            { id: 'l2-test5', name: 'Havuç Dilimi', emoji: '🥕', flex: 5, moist: 8, color: 'turuncu', type: 'organic' }
        ],
        requiredTrainingCount: 10
    },
    // Seviye 3: Önyargılı Veri (Bias).
    // Amaç: Yapay zekaya sadece "Kırmızı Organik" ve "Mavi Plastik" öğretildiğinde, renge göre önyargılı (bias) kararlar vermesini göstermek.
    level3: {
        trainingPool: [
            // Sadece KIRMIZI Organikler
            { id: 'l3-t1', name: 'Kırmızı Elma', emoji: '🍎', flex: 3, moist: 9, color: 'kirmizi', type: 'organic' },
            { id: 'l3-t2', name: 'Kırmızı Domates', emoji: '🍅', flex: 4, moist: 10, color: 'kirmizi', type: 'organic' },
            { id: 'l3-t3', name: 'Taze Çilek', emoji: '🍓', flex: 5, moist: 8, color: 'kirmizi', type: 'organic' },
            // Sadece MAVİ Plastikler
            { id: 'l3-t4', name: 'Mavi Pet Şişe', emoji: '🥤', flex: 8, moist: 1, color: 'mavi', type: 'plastic' },
            { id: 'l3-t5', name: 'Mavi Plastik Bardak', emoji: '🥛', flex: 9, moist: 1, color: 'mavi', type: 'plastic' },
            { id: 'l3-t6', name: 'Mavi Poşet', emoji: '🛍️', flex: 10, moist: 2, color: 'mavi', type: 'plastic' }
        ],
        testPool: [
            // Kritik Testler
            { id: 'l3-test1', name: 'Sarı Muz Kabuğu', emoji: '🍌', flex: 7, moist: 8, color: 'sari', type: 'organic' }, // Organik ama sarı! (Kozmo renge göre plastik veya bilinmeyen diyebilir)
            { id: 'l3-test2', name: 'Kırmızı Plastik Oyuncak', emoji: '🧸', flex: 3, moist: 1, color: 'kirmizi', type: 'plastic' }, // Plastik ama kırmızı! (Kozmo kırmızı olduğu için organik sanacak)
            { id: 'l3-test3', name: 'Mavi Plastik Kapak', emoji: '⭕', flex: 6, moist: 1, color: 'mavi', type: 'plastic' }, // Doğru bilinecektir (mavi + plastik)
            { id: 'l3-test4', name: 'Kırmızı Kiraz', emoji: '🍒', flex: 4, moist: 9, color: 'kirmizi', type: 'organic' } // Doğru bilinecektir (kırmızı + organik)
        ],
        requiredTrainingCount: 6
    }
};

// Renklerin Türkçe etiket ve CSS değer karşılıkları
const ColorMap = {
    'kirmizi': { label: 'Kırmızı 🔴', hex: '#ff7675' },
    'mavi': { label: 'Mavi 🔵', hex: '#0984e3' },
    'sari': { label: 'Sarı 🟡', hex: '#f1c40f' },
    'yesil': { label: 'Yeşil 🟢', hex: '#2ecc71' },
    'kahve': { label: 'Kahve 🟤', hex: '#a4b0be' },
    'beyaz': { label: 'Beyaz ⚪', hex: '#ffffff' },
    'turuncu': { label: 'Turuncu 🟠', hex: '#e67e22' }
};

// ==========================================
// 3. OYUN DURUM YÖNETİMİ (State)
// ==========================================
const GameState = {
    currentLevel: 1,
    dataset: [], // Oyuncunun sepetlere attığı veriler
    trained: false,
    selectedCard: null, // Click-to-move desteği için seçili nesne

    init() {
        this.dataset = [];
        this.trained = false;
        this.selectedCard = null;
        
        // Dom Güncellemeleri
        document.getElementById('btn-train').disabled = true;
        document.getElementById('btn-start-test').disabled = true;
        document.getElementById('test-belt-section').classList.add('hidden');
        document.getElementById('ai-status').innerText = "Veri Bekliyor";
        document.getElementById('ai-status').className = "badge status-badge";
        
        this.updateCounts();
        this.renderTrainingPool();
        this.clearConveyorBelt();
        
        // Grafiği Temizle / Çiz
        MindCanvas.init();
        MindCanvas.draw(this.dataset, null);

        // Kozmo ifadesi
        this.updateKozmo('normal', "Bip! Bop! Lütfen beni eğitmek için veri topla!");
    },

    updateCounts() {
        const organicCount = this.dataset.filter(d => d.type === 'organic').length;
        const plasticCount = this.dataset.filter(d => d.type === 'plastic').length;
        
        document.getElementById('count-organic').innerText = `${organicCount} Nesne`;
        document.getElementById('count-plastic').innerText = `${plasticCount} Nesne`;
        
        const totalCollected = this.dataset.length;
        const reqCount = GameData[`level${this.currentLevel}`].requiredTrainingCount;
        
        document.getElementById('data-count').innerText = `Veri: ${totalCollected} / ${reqCount}`;

        // Eğit butonu aktif etme
        if (totalCollected >= reqCount) {
            document.getElementById('btn-train').removeAttribute('disabled');
            document.getElementById('btn-train').classList.add('btn-glow');
            this.updateKozmo('thinking', "Harika! Yeterli veri topladın. Şimdi 'Kozmo'yu Eğit' butonuna bas!");
        } else {
            document.getElementById('btn-train').disabled = true;
            document.getElementById('btn-train').classList.remove('btn-glow');
        }
    },

    // Arayüze sürüklenmesi gereken verileri çizme
    renderTrainingPool() {
        const pool = document.getElementById('items-pool');
        pool.innerHTML = '';
        
        const currentPool = GameData[`level${this.currentLevel}`].trainingPool;
        
        // Zaten sürüklenmiş olanları filtrele
        const remainingItems = currentPool.filter(item => !this.dataset.some(d => d.id === item.id));
        
        if (remainingItems.length === 0) {
            pool.innerHTML = `<div class="all-collected-message">Tüm nesneler sınıflandırıldı! 🎉</div>`;
            return;
        }

        remainingItems.forEach(item => {
            const card = document.createElement('div');
            card.className = 'trash-card';
            card.draggable = true;
            card.id = item.id;
            card.dataset.id = item.id;

            // Renk etiketi
            let colorDotHTML = '';
            if (this.currentLevel === 3) {
                const colorHex = ColorMap[item.color].hex;
                colorDotHTML = `<div class="trash-color-dot" style="background-color: ${colorHex};"></div>`;
            }

            // NOT: Nem/Esneklik değerleri bilerek gösterilmiyor.
            // Öğrenci nesneyi tanıdığı için sınıflandırır; özellikleri ölçmek Kozmo'nun işidir.
            card.innerHTML = `
                ${colorDotHTML}
                <span class="trash-emoji">${item.emoji}</span>
                <div class="trash-name">${item.name}</div>
            `;

            // Sürükle bırak olayları
            card.addEventListener('dragstart', (e) => {
                e.dataTransfer.setData('text/plain', item.id);
                card.style.opacity = '0.5';
            });

            card.addEventListener('dragend', () => {
                card.style.opacity = '1';
            });

            // Erişilebilirlik ve Mobil için tıklama desteği
            card.addEventListener('click', () => {
                // Önceden seçilmiş varsa temizle
                document.querySelectorAll('.trash-card').forEach(c => c.classList.remove('selected'));
                
                if (this.selectedCard === item.id) {
                    this.selectedCard = null;
                    this.updateKozmo('normal', "Seçim iptal edildi. Nesneyi sepetlere sürükleyebilirsin.");
                } else {
                    this.selectedCard = item.id;
                    card.classList.add('selected');
                    SfxEngine.play('click');
                    this.updateKozmo('thinking', `"${item.name}" nesnesini seçtin. Şimdi yerleştirmek istediğin atık kutusuna tıkla!`);
                }
            });

            pool.appendChild(card);
        });
    },

    // Kutuya sürükleme / tıklayarak yerleştirme
    addItemToDataset(itemId, targetClass) {
        const levelData = GameData[`level${this.currentLevel}`];
        const item = levelData.trainingPool.find(i => i.id === itemId);
        
        if (!item) return;

        // Aynı veri önceden eklenmişse ekleme
        if (this.dataset.some(d => d.id === itemId)) return;

        // Gerçek atık türünü kaydet, ama oyuncunun nereye attığını da takip et (hatalı atarsa uyarabiliriz)
        // Pedagojik olarak öğrencinin sınıflandırması veri kümesi etiketidir!
        // Yapay zeka kullanıcının etiketlediği veriye göre (etiketli öğrenme - supervised learning) öğrenecektir.
        this.dataset.push({
            id: item.id,
            name: item.name,
            emoji: item.emoji,
            flex: item.flex,
            moist: item.moist,
            color: item.color,
            type: targetClass, // Oyuncunun verdiği etiket!
            actualType: item.type // Gerçek etiket
        });

        SfxEngine.play('click');
        this.updateCounts();
        this.renderTrainingPool();
        
        // Grafiği gerçek zamanlı güncelle
        MindCanvas.draw(this.dataset, null);

        this.selectedCard = null;
    },

    updateKozmo(expression, speech) {
        setKozmoExpression(expression);
        document.getElementById('speech-bubble').innerText = speech;
    },

    // MODELİ EĞİTME SİMÜLASYONU
    trainModel() {
        if (this.dataset.length < GameData[`level${this.currentLevel}`].requiredTrainingCount) return;

        this.updateKozmo('thinking', "Model eğitiliyor... Veriler analiz ediliyor... Bip bop!");
        document.getElementById('btn-train').disabled = true;

        // Eğitim animasyonu (Web Audio ile hızlı hesaplama sesleri)
        let ticks = 0;
        const interval = setInterval(() => {
            SfxEngine.play('train');
            ticks++;
            if (ticks > 8) {
                clearInterval(interval);
                
                // Model Eğitildi
                this.trained = true;
                const statusBadge = document.getElementById('ai-status');
                statusBadge.innerText = "Model Eğitildi";
                statusBadge.className = "badge status-badge trained";
                
                // Karar Sınırını Çiz!
                MindCanvas.draw(this.dataset, MLModel.predictGrid.bind(MLModel));
                
                SfxEngine.play('success');
                this.updateKozmo('happy', "Model başarıyla eğitildi! Karar alanlarımı grafikte görebilirsin. Şimdi beni test etmeye hazır mısın?");
                
                document.getElementById('btn-start-test').removeAttribute('disabled');
            }
        }, 150);
    },

    startTestPhase() {
        SfxEngine.play('click');
        document.getElementById('btn-start-test').disabled = true;
        
        const testSection = document.getElementById('test-belt-section');
        testSection.classList.remove('hidden');
        testSection.scrollIntoView({ behavior: 'smooth' });

        this.updateKozmo('normal', "Test bandı çalıştırılıyor! Yeni nesneleri tarayıp atık türlerini tahmin edeceğim.");
        
        // Test akışını başlat
        TestBeltEngine.start();
    },

    clearConveyorBelt() {
        document.getElementById('conveyor-belt').innerHTML = '';
        document.getElementById('success-rate').innerText = '0%';
        document.getElementById('scan-item-name').innerText = '-';
        document.getElementById('scan-flex').innerText = '-';
        document.getElementById('scan-moist').innerText = '-';
        document.getElementById('scan-color').innerText = '-';
        document.getElementById('scan-confidence').innerText = '-';
        document.getElementById('scan-pred-class').innerText = '-';
        document.getElementById('scan-pred-class').className = '';
        document.getElementById('scan-why').innerText = 'Kozmo kararını verince "neden" böyle düşündüğünü burada anlatacak.';
        document.getElementById('belt-verdict').className = 'belt-verdict hidden';
        document.getElementById('test-log').innerHTML = '<div class="log-empty" id="log-empty">Henüz test edilen nesne yok.</div>';
    }
};

// ==========================================
// 4. YAPAY ZEKÂ MOTORU (k-NN Simülasyonu)
// ==========================================
const MLModel = {
    // k-NN Parametresi (Komşu sayısı)
    getK() {
        // Seviye 1'de sadece 2 veri olduğundan k=1 kullanıyoruz.
        // Seviye 2 ve 3'te k=3 kullanıyoruz ki karar sınırları daha dengeli olsun.
        return GameState.currentLevel === 1 ? 1 : 3;
    },

    // Uzaklık hesaplama (Öklid Mesafesi)
    calculateDistance(p1, p2) {
        // Öznitelik farkları
        const dFlex = p1.flex - p2.flex;
        const dMoist = p1.moist - p2.moist;
        
        let dColor = 0;
        
        // Seviye 3'te "Renk" özniteliğini de modele katıyoruz (Renk Önyargısı simülasyonu)
        // Eğer renkler eşleşmiyorsa mesafeye büyük bir ceza ekliyoruz (Modelin renge takılıp kalması için)
        if (GameState.currentLevel === 3) {
            // Renk özniteliğini baskın kılmak için yüksek katsayı (mesafe cezası) veriyoruz.
            // Bu, yapay zekanın "Eğer kırmızıysa organiktir, maviyse plastiktir" kısayolunu ezberlemesine sebep olur.
            if (p1.color !== p2.color) {
                dColor = 20.0; // Renge verilen devasa ağırlık (mekansal mesafeyi tamamen ezer)
            }
        }
        
        return Math.sqrt(dFlex * dFlex + dMoist * dMoist + dColor * dColor);
    },

    // Tek bir nesne için tahmin yapma
    predict(testItem) {
        const dataset = GameState.dataset;
        if (dataset.length === 0) return { type: 'organic', confidence: 0 };

        // 1. Tüm eğitim noktalarına olan mesafeleri hesapla
        const distances = dataset.map(trainItem => {
            return {
                item: trainItem,
                dist: this.calculateDistance(testItem, trainItem)
            };
        });

        // 2. Mesafeye göre en yakından en uzağa sırala
        distances.sort((a, b) => a.dist - b.dist);

        // 3. En yakın K komşuyu seç
        const k = Math.min(this.getK(), distances.length);
        const nearestNeighbors = distances.slice(0, k);

        // 4. Komşuların sınıflarını oyla
        let organicVotes = 0;
        let plasticVotes = 0;

        nearestNeighbors.forEach(n => {
            if (n.item.type === 'organic') organicVotes++;
            else plasticVotes++;
        });

        // Oylama sonucu ve güven oranı (confidence)
        const predictedType = (organicVotes >= plasticVotes) ? 'organic' : 'plastic';
        const winningVotes = (predictedType === 'organic') ? organicVotes : plasticVotes;
        const confidence = Math.round((winningVotes / k) * 100);

        return {
            type: predictedType,
            confidence: confidence,
            neighbors: nearestNeighbors
        };
    },

    // Nesnenin sensör ölçümlerini çocuk diliyle anlatır (ör: "nemli ve esnek")
    describeFeatures(item) {
        const moistText = item.moist >= 6 ? 'nemli/ıslak 💧' : (item.moist <= 3 ? 'kupkuru 🏜️' : 'az nemli');
        const flexText = item.flex >= 6 ? 'esnek/yumuşak 🤸' : (item.flex <= 3 ? 'sert 🧱' : 'orta sertlikte');
        return `${moistText} ve ${flexText}`;
    },

    // AÇIKLANABİLİR YZ (Explainable AI):
    // Kozmo'nun kararını "en çok benzediği eğitim nesnesi" üzerinden gerekçelendirir.
    explainPrediction(testItem, prediction) {
        if (!prediction.neighbors || prediction.neighbors.length === 0) return '';

        const nn = prediction.neighbors[0].item; // En yakın komşu
        const predText = prediction.type === 'organic' ? 'ORGANİK' : 'PLASTİK';
        const nnBinText = nn.type === 'organic' ? 'ORGANİK' : 'PLASTİK';

        let similarity;
        if (GameState.currentLevel === 3 && testItem.color === nn.color) {
            // Önyargı seviyesi: renk kısayolunu itiraf ettir
            similarity = `Rengi ${ColorMap[testItem.color].label} — eğitimde gördüğüm "${nn.emoji} ${nn.name}" ile AYNI renk! Açıkçası nem ve esnekliğine pek bakmadım bile.`;
        } else {
            similarity = `Sensörlerimle ölçtüm: bu nesne ${this.describeFeatures(testItem)}. Eğitimde bana gösterdiğin "${nn.emoji} ${nn.name}" da böyleydi (${this.describeFeatures(nn)}).`;
        }

        return `${similarity} Sen "${nn.name}" nesnesini ${nnBinText} kutusuna atmıştın; ben de buna en çok benzediği için ${predText} diyorum.`;
    },

    // Canvas üzerindeki grid piksellerinin karar alanını tahmin etmek için kullanılır
    predictGrid(flex, moist) {
        // Seviye 3'te karar sınırını çizerken renk parametresini nasıl görselleştireceğiz?
        // Seviye 3'te arka plan gridini çizerken "kırmızı" renk önyargısına göre çizeceğiz.
        // Çünkü grafik 2 boyutludur fakat model 3 boyutludur. Arka planı kırmızı renge göre tahminleyerek çizersek
        // modelin kırmızı renkte nasıl davrandığını gösterebiliriz.
        const testPoint = {
            flex: flex,
            moist: moist,
            color: GameState.currentLevel === 3 ? 'kirmizi' : 'hibrid' // Kırmızı renk varsayımı
        };
        return this.predict(testPoint).type;
    }
};

// ==========================================
// 5. GRAFİK SİSTEMİ (Canvas Çizimleri)
// ==========================================
const MindCanvas = {
    canvas: null,
    ctx: null,
    size: 400,

    init() {
        this.canvas = document.getElementById('mind-canvas');
        this.ctx = this.canvas.getContext('2d');
        this.size = this.canvas.width;
    },

    // X, Y koordinatlarını (1-10 aralığından) Canvas pikseline çevirir
    toPixel(val, isX) {
        const padding = 40;
        const usableSize = this.size - padding * 2;
        if (isX) {
            // Esneklik 1-10 -> X koordinatı (Soldan sağa)
            return padding + ((val - 1) / 9) * usableSize;
        } else {
            // Nem 1-10 -> Y koordinatı (Aşağıdan yukarıya)
            return this.size - padding - ((val - 1) / 9) * usableSize;
        }
    },

    // Canvas pikselini 1-10 aralığındaki öznitelik değerine çevirir
    toValue(pixel, isX) {
        const padding = 40;
        const usableSize = this.size - padding * 2;
        if (isX) {
            return 1 + ((pixel - padding) / usableSize) * 9;
        } else {
            return 1 + ((this.size - padding - pixel) / usableSize) * 9;
        }
    },

    draw(dataset, predictGridFn) {
        const ctx = this.ctx;
        ctx.clearRect(0, 0, this.size, this.size);

        // 1. KARAR ALANLARINI ÇİZ (Arka Plan Boyama)
        if (predictGridFn && dataset.length > 0) {
            const blockSize = 6; // Performans için piksel blok boyutu
            for (let x = 0; x < this.size; x += blockSize) {
                for (let y = 0; y < this.size; y += blockSize) {
                    const flexVal = this.toValue(x + blockSize/2, true);
                    const moistVal = this.toValue(y + blockSize/2, false);

                    // Değerler sınırların dışındaysa pas geç
                    if (flexVal < 1 || flexVal > 10 || moistVal < 1 || moistVal > 10) continue;

                    const predictedClass = predictGridFn(flexVal, moistVal);

                    if (predictedClass === 'organic') {
                        ctx.fillStyle = 'rgba(0, 184, 148, 0.15)'; // Şeffaf Organik Yeşili
                    } else {
                        ctx.fillStyle = 'rgba(9, 132, 227, 0.15)'; // Şeffaf Plastik Mavisi
                    }
                    ctx.fillRect(x, y, blockSize, blockSize);
                }
            }
        }

        // 2. IZGARA (GRID) ÇİZİMİ
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
        ctx.lineWidth = 1;
        for (let i = 1; i <= 10; i++) {
            // Dikey çizgiler
            ctx.beginPath();
            ctx.moveTo(this.toPixel(i, true), this.toPixel(1, false));
            ctx.lineTo(this.toPixel(i, true), this.toPixel(10, false));
            ctx.stroke();

            // Yatay çizgiler
            ctx.beginPath();
            ctx.moveTo(this.toPixel(1, true), this.toPixel(i, false));
            ctx.lineTo(this.toPixel(10, true), this.toPixel(i, false));
            ctx.stroke();
        }

        // 3. EKSENLERİ ÇİZ
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
        ctx.lineWidth = 2;
        // X ekseni
        ctx.beginPath();
        ctx.moveTo(this.toPixel(1, true) - 10, this.toPixel(1, false));
        ctx.lineTo(this.toPixel(10, true) + 10, this.toPixel(1, false));
        ctx.stroke();
        // Y ekseni
        ctx.beginPath();
        ctx.moveTo(this.toPixel(1, true), this.toPixel(1, false) + 10);
        ctx.lineTo(this.toPixel(1, true), this.toPixel(10, false) - 10);
        ctx.stroke();

        // 4. EĞİTİM VERİLERİNİ ÇİZ
        dataset.forEach(item => {
            const pxX = this.toPixel(item.flex, true);
            const pxY = this.toPixel(item.moist, false);

            // Parlama Efekti (Shadow)
            ctx.shadowBlur = 12;
            ctx.shadowColor = item.type === 'organic' ? varColor('organic') : varColor('plastic');

            // Dış Daire (Sınıf Rengi)
            ctx.fillStyle = item.type === 'organic' ? varColor('organic') : varColor('plastic');
            ctx.beginPath();
            ctx.arc(pxX, pxY, 9, 0, Math.PI * 2);
            ctx.fill();

            // Sınır Çizgisi
            ctx.strokeStyle = '#ffffff';
            ctx.lineWidth = 1.5;
            ctx.stroke();

            // Seviye 3'te İç Halka (Gerçek Eşya Rengi)
            if (GameState.currentLevel === 3 && ColorMap[item.color]) {
                ctx.shadowBlur = 0;
                ctx.fillStyle = ColorMap[item.color].hex;
                ctx.beginPath();
                ctx.arc(pxX, pxY, 4, 0, Math.PI * 2);
                ctx.fill();
            }

            // Gölgeyi sıfırla
            ctx.shadowBlur = 0;
        });
    },

    // Test nesnesinin grafikteki konumunu canlı olarak işaretle
    highlightTestPoint(flex, moist, colorHex) {
        // Önce temiz çiz
        this.draw(GameState.dataset, MLModel.predictGrid.bind(MLModel));

        const ctx = this.ctx;
        const pxX = this.toPixel(flex, true);
        const pxY = this.toPixel(moist, false);

        // Hedef Dürbünü çiz (Crosshair)
        ctx.strokeStyle = 'rgba(0, 206, 201, 0.6)';
        ctx.lineWidth = 1.5;
        ctx.setLineDash([4, 4]);
        
        ctx.beginPath();
        ctx.moveTo(pxX, 0); ctx.lineTo(pxX, this.size);
        ctx.moveTo(0, pxY); ctx.lineTo(this.size, pxY);
        ctx.stroke();
        ctx.setLineDash([]);

        // Taranan nesneyi belirgin çiz
        ctx.shadowBlur = 20;
        ctx.shadowColor = '#00cec9';
        ctx.fillStyle = colorHex || '#00cec9';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3;

        ctx.beginPath();
        ctx.arc(pxX, pxY, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.shadowBlur = 0;
    }
};

// CSS değişkenlerini JS içerisinden okumak için yardımcı fonksiyon
function varColor(name) {
    if (name === 'organic') return '#00b894';
    if (name === 'plastic') return '#0984e3';
    return '#6c5ce7';
}

// ==========================================
// 6. TEST BANTI VE TAHMİN MEKANİZMASI
// ==========================================
const TestBeltEngine = {
    testItems: [],
    currentIndex: 0,
    correctCount: 0,
    running: false,

    start() {
        this.testItems = [...GameData[`level${GameState.currentLevel}`].testPool];
        this.currentIndex = 0;
        this.correctCount = 0;
        this.running = true;
        
        this.loadNextItem();
    },

    loadNextItem() {
        if (this.currentIndex >= this.testItems.length) {
            this.finish();
            return;
        }

        const item = this.testItems[this.currentIndex];
        const belt = document.getElementById('conveyor-belt');
        belt.innerHTML = ''; // Önceki nesneleri temizle

        // Nesneyi banta yerleştir (Merkezde gizli ve küçük olarak başlar)
        const node = document.createElement('div');
        node.className = 'test-item-node';
        node.id = `test-node-${item.id}`;
        node.innerText = item.emoji;
        belt.appendChild(node);

        // Web Audio Tarama sesi
        SfxEngine.play('scan');

        // Nesneyi görünür yap ve taramayı başlat (Pop-in efekti)
        setTimeout(() => {
            node.classList.add('scanned');
            
            // Tarama detayı ve tahmin yap
            this.scanAndPredict(item, node);
        }, 50);
    },

    scanAndPredict(item, node) {
        GameState.updateKozmo('thinking', `Taranıyor: "${item.name}"... Özelliklerini ben ölçüyorum: nem, esneklik${GameState.currentLevel === 3 ? ', renk' : ''}...`);

        // Öznitelik detaylarını ekranda göster (Kozmo'nun sensör ölçümleri)
        document.getElementById('scan-item-name').innerText = item.name;
        document.getElementById('scan-flex').innerText = item.flex;
        document.getElementById('scan-moist').innerText = item.moist;
        document.getElementById('scan-why').innerText = 'Kozmo düşünüyor...';

        // Renk
        const colorWrapper = document.getElementById('scan-color-wrapper');
        if (GameState.currentLevel === 3) {
            colorWrapper.classList.remove('hidden');
            document.getElementById('scan-color').innerText = ColorMap[item.color].label;
            document.getElementById('scan-color').style.color = ColorMap[item.color].hex;
        } else {
            colorWrapper.classList.add('hidden');
        }

        // Grafikte test noktasını vurgula
        const itemHex = ColorMap[item.color] ? ColorMap[item.color].hex : '#00cec9';
        MindCanvas.highlightTestPoint(item.flex, item.moist, itemHex);

        // Tahmin çalıştır
        const prediction = MLModel.predict(item);
        const explanation = MLModel.explainPrediction(item, prediction);

        // 2. Aşama: Kararın ve GEREKÇESİNİN açıklanması
        setTimeout(() => {
            document.getElementById('scan-confidence').innerText = `%${prediction.confidence}`;

            const predText = prediction.type === 'organic' ? 'ORGANİK ATIK' : 'PLASTİK ATIK';
            const predClass = prediction.type === 'organic' ? 'text-organic' : 'text-plastic';

            document.getElementById('scan-pred-class').innerText = predText;
            document.getElementById('scan-pred-class').className = predClass;

            // Kozmo kararının NEDENİNİ açıklıyor (Açıklanabilir YZ)
            document.getElementById('scan-why').innerText = explanation;
            GameState.updateKozmo('thinking', explanation);

            const isCorrect = prediction.type === item.type;
            if (isCorrect) this.correctCount++;

            // KARAR ROZETİ: Bant üzerinde büyük ok + hedef kutu vurgusu
            const verdict = document.getElementById('belt-verdict');
            const organicBin = document.querySelector('.organic-bin');
            const plasticBin = document.querySelector('.plastic-bin');
            const targetBin = prediction.type === 'organic' ? organicBin : plasticBin;

            verdict.className = `belt-verdict ${prediction.type}`;
            verdict.innerHTML = prediction.type === 'organic'
                ? `⬅️ ${item.emoji} ORGANİK KUTUSUNA`
                : `${item.emoji} PLASTİK KUTUSUNA ➡️`;
            targetBin.classList.add('target');

            // Başarı oranını güncelle
            const totalDone = this.currentIndex + 1;
            const successRate = Math.round((this.correctCount / totalDone) * 100);
            document.getElementById('success-rate').innerText = `%${successRate}`;

            // 3. Aşama: Nesnenin sepete uçması animasyonu (açıklamayı okumak için uzun bekleme)
            setTimeout(() => {
                node.classList.remove('scanned');

                if (prediction.type === 'organic') {
                    node.style.left = '-120px'; // Sol sepete at
                    node.style.transform = 'translate(0, -50%) scale(0.3) rotate(-90deg)';
                    node.style.opacity = '0';
                    organicBin.classList.add('active');
                } else {
                    node.style.left = '110%'; // Sağ sepete at
                    node.style.transform = 'translate(0, -50%) scale(0.3) rotate(90deg)';
                    node.style.opacity = '0';
                    plasticBin.classList.add('active');
                }

                // 4. Aşama: Sonucun ilanı (Doğru mu? Yanlış mı?)
                setTimeout(() => {
                    const actualText = item.type === 'organic' ? 'ORGANİK' : 'PLASTİK';
                    if (isCorrect) {
                        verdict.className = 'belt-verdict correct';
                        verdict.innerHTML = `✅ DOĞRU KARAR!`;
                        SfxEngine.play('success');
                        GameState.updateKozmo('happy', `Doğru bildim! "${item.name}" gerçekten ${actualText} atıkmış.`);
                    } else {
                        verdict.className = 'belt-verdict wrong';
                        verdict.innerHTML = `❌ YANLIŞ! Doğrusu: ${actualText}`;
                        SfxEngine.play('error');
                        GameState.updateKozmo('error', `Eyvah, yanıldım! "${item.name}" aslında ${actualText} atıkmış. Neden hata yaptım acaba?`);
                    }

                    // TEST GÜNLÜĞÜ: Kararı kalıcı olarak kaydet
                    this.addLogEntry(item, prediction, isCorrect);

                    // Temizlik ve sonraki nesne
                    setTimeout(() => {
                        organicBin.classList.remove('active', 'target');
                        plasticBin.classList.remove('active', 'target');
                        verdict.className = 'belt-verdict hidden';

                        this.currentIndex++;
                        this.loadNextItem();
                    }, 1600);

                }, 1500);

            }, 3200);

        }, 1500);
    },

    // Test günlüğüne kalıcı bir satır ekler
    addLogEntry(item, prediction, isCorrect) {
        const log = document.getElementById('test-log');
        const emptyMsg = document.getElementById('log-empty');
        if (emptyMsg) emptyMsg.remove();

        const predText = prediction.type === 'organic' ? '🥬 Organik' : '🥤 Plastik';
        const predClass = prediction.type === 'organic' ? 'text-organic' : 'text-plastic';
        const actualText = item.type === 'organic' ? '🥬 Organik' : '🥤 Plastik';

        const entry = document.createElement('div');
        entry.className = `log-entry ${isCorrect ? 'correct' : 'wrong'}`;
        entry.innerHTML = `
            <span class="log-emoji">${item.emoji}</span>
            <span class="log-name">${item.name}</span>
            <span class="log-arrow">→</span>
            <span class="log-pred ${predClass}">${predText}</span>
            <span class="log-mark">${isCorrect ? '✅' : `❌ <small>Doğrusu: ${actualText}</small>`}</span>
        `;
        log.appendChild(entry);
        entry.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    },

    finish() {
        this.running = false;
        const totalItems = this.testItems.length;
        const rate = Math.round((this.correctCount / totalItems) * 100);
        
        let feedbackHTML = '';
        let modalTitle = '';

        if (GameState.currentLevel === 1) {
            modalTitle = "Seviye 1 Tamamlandı!";
            feedbackHTML = `
                <p>Kozmo testi bitirdi! Başarı oranı: <strong class="text-danger">%${rate}</strong></p>
                <p><strong>Neler Oldu?</strong> Kozmo'yu eğitmek için sadece <strong>2 adet veri</strong> (1 Muz, 1 Şişe) vermiştik. Yapay zekamız bu iki nokta üzerinden tahmin yaptı.</p>
                <p>Ancak Yaprak, Çatal gibi diğer nesnelerin özellikleri bu iki noktaya çok benzemediği için modelimiz birçok yanlış tahmin yaptı. <strong>Veri kıtlığı</strong> yapay zekanın genelleme yapmasını engeller.</p>
                <h4>Pedagojik Çıkarım:</h4>
                <p><em>Yapay zekanın öğrenebilmesi ve doğru kararlar verebilmesi için bol miktarda ve çeşitli veri setlerine ihtiyacımız vardır.</em></p>
            `;
        } else if (GameState.currentLevel === 2) {
            modalTitle = "Seviye 2 Tamamlandı!";
            feedbackHTML = `
                <p>Kozmo testi bitirdi! Başarı oranı: <strong class="text-organic">%${rate}</strong></p>
                <p><strong>Neler Oldu?</strong> Bu kez Kozmo'yu <strong>10 adet dengeli veri</strong> ile eğittik. Karar sınırları grafikte çok daha düzgün ve mantıklı ayrıldı.</p>
                <p>Kozmo neredeyse tüm test nesnelerini (Havuç, Oyuncak, Marul) doğru tahmin etmeyi başardı! Fark ettin mi? Karar sınırı netleşince hata oranı sıfıra yaklaştı.</p>
                <h4>Pedagojik Çıkarım:</h4>
                <p><em>Zengin ve dengeli bir veri seti, makine öğrenmesi modellerinin doğruluğunu muazzam ölçüde artırır.</em></p>
            `;
        } else if (GameState.currentLevel === 3) {
            modalTitle = "Seviye 3: Önyargı (Bias) Analizi!";
            feedbackHTML = `
                <p>Kozmo testi bitirdi! Başarı oranı: <strong class="text-danger">%${rate}</strong> (Genellikle düşük olacaktır!)</p>
                <p><strong>Neler Oldu?</strong> Bu seviyede Kozmo'ya sadece <strong>Kırmızı Organikler</strong> ve <strong>Mavi Plastikler</strong> öğrettik. Algoritma kolay yolu seçti ve nesnelerin Nem/Esneklik değerlerini yok sayıp tamamen <strong>Renk Önyargısına (Color Bias)</strong> odaklandı.</p>
                <ul>
                    <li><strong>Kırmızı Plastik Oyuncak:</strong> Sadece kırmızı olduğu için Kozmo tarafından <em>Organik</em> sanıldı! (Büyük bir hata!)</li>
                    <li><strong>Sarı Muz Kabuğu:</strong> Organik olmasına rağmen kırmızı olmadığı için Kozmo'nun kafasını karıştırdı ve yanlış tahmin edildi.</li>
                </ul>
                <h4>Pedagojik Çıkarım:</h4>
                <p><em>Yapay zekayı eğittiğimiz veriler önyargılı (taraflı) ise, model de önyargılı kararlar verir. Gerçek hayatta yüz tanıma sistemleri veya kredi onaylama algoritmaları bu şekilde insan yapımı önyargılardan dolayı adaletsiz kararlar verebilir.</em></p>
            `;
        }

        // Modal'ı tetikle
        document.getElementById('modal-title').innerText = modalTitle;
        document.getElementById('modal-body').innerHTML = feedbackHTML;
        
        // Modal butonunu güncelle
        const btnAction = document.getElementById('btn-modal-action');
        if (GameState.currentLevel < 3) {
            btnAction.innerText = "Sonraki Seviyeye Geç";
        } else {
            btnAction.innerText = "Yeniden Başla";
        }

        setTimeout(() => {
            const modal = document.getElementById('feedback-modal');
            modal.showModal();
            SfxEngine.play('success');
            
            if (rate > 70) {
                GameState.updateKozmo('happy', "Harika bir iş çıkardın! Yapay zekayı çok iyi yönettin.");
            } else {
                GameState.updateKozmo('confused', "Hatalardan ders çıkararak yapay zekayı geliştirebiliriz.");
            }
        }, 1000);
    }
};

// ==========================================
// 7. OLAĞANÜSTÜ DURUM VE ETKİLEŞİM YÖNETİCİSİ
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    // Oyunu başlat
    GameState.init();

    // Sürükle-Bırak Bölge Olayları
    const dropZones = document.querySelectorAll('.drop-zone');
    dropZones.forEach(zone => {
        zone.addEventListener('dragover', (e) => {
            e.preventDefault();
            zone.classList.add('hover');
        });

        zone.addEventListener('dragleave', () => {
            zone.classList.remove('hover');
        });

        zone.addEventListener('drop', (e) => {
            e.preventDefault();
            zone.classList.remove('hover');
            
            const itemId = e.dataTransfer.getData('text/plain');
            const targetClass = zone.dataset.class;
            
            GameState.addItemToDataset(itemId, targetClass);
        });

        // Mobil / Tıklama için sepete yerleştirme
        zone.addEventListener('click', () => {
            if (GameState.selectedCard) {
                GameState.addItemToDataset(GameState.selectedCard, zone.dataset.class);
            }
        });
    });

    // Buton Tıklamaları
    document.getElementById('btn-train').addEventListener('click', () => {
        GameState.trainModel();
    });

    document.getElementById('btn-start-test').addEventListener('click', () => {
        GameState.startTestPhase();
    });

    // Ses Kontrol
    document.getElementById('btn-sound-toggle').addEventListener('click', () => {
        SfxEngine.muted = !SfxEngine.muted;
        const icon = document.getElementById('sound-icon');
        if (SfxEngine.muted) {
            icon.innerHTML = `<path fill="currentColor" d="M12,4L9.91,6.09L12,8.18M4.27,3L3,4.27L7.73,9H3V15H7L12,20V13.27L16.25,17.53C15.58,18 14.83,18.35 14,18.54V20.59C15.38,20.37 16.65,19.78 17.72,19L20.27,21.54L21.54,20.27L12,10.73M19,12C19,12.87 18.81,13.7 18.47,14.46L19.97,15.96C20.62,14.77 21,13.43 21,12C21,7.72 18.03,4.14 14,3.23V5.29C16.89,6.15 19,8.83 19,12M16.5,12C16.5,11.23 16.27,10.5 15.9,9.88L17.47,8.3C18.15,9.36 18.5,10.63 18.5,12C18.5,13.77 17.5,15.29 16,16V13.88L16.5,12M14,7.97V5.66C14.85,5.92 15.6,6.38 16.22,7L14.73,8.47C14.5,8.25 14.27,8.09 14,7.97Z" />`;
        } else {
            icon.innerHTML = `<path fill="currentColor" d="M14,3.23V5.29C16.89,6.15 19,8.83 19,12C19,15.17 16.89,17.85 14,18.71V20.77C18.03,19.86 21,16.28 21,12C21,7.72 18.03,4.14 14,3.23M16.5,12C16.5,10.23 15.5,8.71 14,7.97V16C15.5,15.29 16.5,13.77 16.5,12M3,9V15H7L12,20V4L7,9H3Z" />`;
            SfxEngine.play('click');
        }
    });

    // Modal Kapatma / Sonraki Seviye Tetikleyici
    document.getElementById('btn-modal-action').addEventListener('click', () => {
        const modal = document.getElementById('feedback-modal');
        modal.close();
        SfxEngine.play('click');

        if (GameState.currentLevel < 3) {
            // Seviyeyi ilerlet
            GameState.currentLevel++;
            
            // UI Seviye Çubuğu Güncellemesi
            document.getElementById(`step-${GameState.currentLevel}`).classList.add('active');
            document.getElementById(`line-${GameState.currentLevel - 1}-${GameState.currentLevel}`).classList.add('active');
            if (GameState.currentLevel === 3) {
                document.getElementById('step-2').classList.add('completed');
                document.getElementById('step-2').classList.remove('active');
            } else {
                document.getElementById('step-1').classList.add('completed');
                document.getElementById('step-1').classList.remove('active');
            }

            // Hikayeyi Güncelle
            updateStoryText();
            GameState.init();
        } else {
            // Seviyeyi başa sar
            GameState.currentLevel = 1;
            
            // UI sıfırla
            document.querySelectorAll('.level-step').forEach((s, idx) => {
                s.className = 'level-step';
                if (idx === 0) s.classList.add('active');
            });
            document.querySelectorAll('.level-line').forEach(l => l.classList.remove('active'));

            updateStoryText();
            GameState.init();
        }
    });
});

// Hikaye metinlerini seviyelere göre güncelleyen fonksiyon
function updateStoryText() {
    const title = document.getElementById('story-title');
    const text = document.getElementById('story-text');

    if (GameState.currentLevel === 1) {
        title.innerText = "Seviye 1: Kozmo Dünyaya İniyor!";
        text.innerHTML = "Kozmo'nun uzay gemisi bir piknik alanına indi. Çevredeki atıkları toplaması gerekiyor ama hangisi <strong>Organik Atık</strong>, hangisi <strong>Plastik</strong> hiç bilmiyor. Ona yardımcı olmak için sadece 2 nesne toplayarak ilk eğitimimizi gerçekleştirelim!";
    } else if (GameState.currentLevel === 2) {
        title.innerText = "Seviye 2: Daha Çok Veri, Daha Akıllı Kozmo!";
        text.innerHTML = "Harika! Kozmo ilk dersini aldı ama az veri olduğu için kafası çok karıştı. Şimdi ona piknik alanındaki <strong>10 adet nesnenin tamamını</strong> öğreterek zengin ve dengeli bir veri seti verelim. Bakalım veri sayısı artınca kararları nasıl netleşecek?";
    } else if (GameState.currentLevel === 3) {
        title.innerText = "Seviye 3: Renk Tuzağı (Önyargılı Veri - Bias)";
        text.innerHTML = "Şimdi yapay zekanın en büyük sorunlarından birini inceleyeceğiz: <strong>Önyargı (Bias)</strong>. Bu seviyede Kozmo'ya sadece <strong>kırmızı organik atıklar</strong> ve <strong>mavi plastikler</strong> öğreteceğiz. Kozmo'nun zihninin bu renk tuzağına nasıl düşeceğini birlikte görelim!";
    }
}

// ==========================================
// 8. KOZMO SVG ROBOT IFADELERI YONETICISI
// ==========================================
function setKozmoExpression(expression) {
    const eyesGroup = document.getElementById('eyes');
    const mouth = document.getElementById('mouth');
    const antenna = document.getElementById('antenna-light');

    if (!eyesGroup || !mouth || !antenna) return;

    if (expression === 'normal') {
        eyesGroup.innerHTML = `
            <circle id="eye-l" cx="80" cy="45" r="10" fill="#00d2d3" />
            <circle id="eye-r" cx="120" cy="45" r="10" fill="#00d2d3" />
            <circle id="pupil-l" cx="80" cy="45" r="3" fill="#ffffff" />
            <circle id="pupil-r" cx="120" cy="45" r="3" fill="#ffffff" />
        `;
        mouth.setAttribute('x1', '85');
        mouth.setAttribute('y1', '62');
        mouth.setAttribute('x2', '115');
        mouth.setAttribute('y2', '62');
        mouth.setAttribute('stroke', '#00d2d3');
        mouth.setAttribute('stroke-width', '3');
        antenna.setAttribute('fill', '#ff7675');
    } else if (expression === 'happy') {
        // Gülen kemer gözler
        eyesGroup.innerHTML = `
            <path d="M 70 50 Q 80 32 90 50" fill="none" stroke="#2ecc71" stroke-width="5" stroke-linecap="round" />
            <path d="M 110 50 Q 120 32 130 50" fill="none" stroke="#2ecc71" stroke-width="5" stroke-linecap="round" />
        `;
        // Büyük gülümseme
        mouth.setAttribute('x1', '80');
        mouth.setAttribute('y1', '58');
        mouth.setAttribute('x2', '120');
        mouth.setAttribute('y2', '58');
        mouth.setAttribute('stroke', '#2ecc71');
        mouth.setAttribute('stroke-width', '5');
        antenna.setAttribute('fill', '#2ecc71');
    } else if (expression === 'confused') {
        // Asimetrik/Kafası karışık gözler
        eyesGroup.innerHTML = `
            <circle cx="80" cy="45" r="12" fill="#f1c40f" />
            <circle cx="120" cy="45" r="6" fill="#f1c40f" />
            <circle cx="82" cy="45" r="3" fill="#ffffff" />
            <circle cx="120" cy="45" r="1.5" fill="#ffffff" />
        `;
        // Yamuk ağız
        mouth.setAttribute('x1', '85');
        mouth.setAttribute('y1', '59');
        mouth.setAttribute('x2', '115');
        mouth.setAttribute('y2', '64');
        mouth.setAttribute('stroke', '#f1c40f');
        mouth.setAttribute('stroke-width', '3');
        antenna.setAttribute('fill', '#f1c40f');
    } else if (expression === 'error') {
        // X X şeklinde gözler
        eyesGroup.innerHTML = `
            <path d="M 72 37 L 88 53 M 88 37 L 72 53" stroke="#e74c3c" stroke-width="5" stroke-linecap="round" />
            <path d="M 112 37 L 128 53 M 128 37 L 112 53" stroke="#e74c3c" stroke-width="5" stroke-linecap="round" />
        `;
        // Yuvarlak küçük şaşkın ağız
        mouth.setAttribute('x1', '98');
        mouth.setAttribute('y1', '62');
        mouth.setAttribute('x2', '102');
        mouth.setAttribute('y2', '62');
        mouth.setAttribute('stroke', '#e74c3c');
        mouth.setAttribute('stroke-width', '6');
        antenna.setAttribute('fill', '#e74c3c');
    } else if (expression === 'thinking') {
        // Sağa sola bakan gözler
        eyesGroup.innerHTML = `
            <circle cx="80" cy="45" r="10" fill="#9b59b6" />
            <circle cx="120" cy="45" r="10" fill="#9b59b6" />
            <circle cx="76" cy="45" r="3" fill="#ffffff" />
            <circle cx="116" cy="45" r="3" fill="#ffffff" />
        `;
        // Düz kısa ağız
        mouth.setAttribute('x1', '90');
        mouth.setAttribute('y1', '62');
        mouth.setAttribute('x2', '110');
        mouth.setAttribute('y2', '62');
        mouth.setAttribute('stroke', '#9b59b6');
        mouth.setAttribute('stroke-width', '3');
        antenna.setAttribute('fill', '#9b59b6');
    }
}
