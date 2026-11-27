/**
 * services/physicsSvgService.js
 * 
 * محرك التوليد الآلي للرسومات والمخططات والمنحنيات البيانية الفيزيائية والكيميائية (SVG Vector Graphics)
 * مخصص للمنهاج الجزائري للتعليم الثانوي (1AS, 2AS, 3AS بكالوريا).
 */

/**
 * ✅ SÉCURITÉ — Neutralisation des chars HTML/JS avant injection dans les SVG
 * Protège contre les injections XSS via le paramètre `title` ou toute chaîne
 * provenant de l'API Gemini / du formulaire utilisateur.
 */
function sanitizeSvgText(str) {
    if (!str || typeof str !== 'string') return '';
    return str
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;')
        .slice(0, 300); // Limite la longueur pour éviter les abus
}

const PhysicsSvgService = {

    /**
     * 1. دارة كهربائية RC (شحن / تفريغ مكثفة)
     */
    generateRcCircuit: function(options = {}) {
        const { title = "الشكل 01: الدارة الكهربائية لدراسة شحن وتفريغ مكثفة", showOscillo = true, showArrows = true } = options;
        return `
<div class="physics-diagram-wrap">
    <svg width="480" height="235" viewBox="0 0 480 235" xmlns="http://www.w3.org/2000/svg" direction="ltr" style="direction: ltr; font-family: 'Cairo', Arial, sans-serif; background: #ffffff; border-radius: 8px;">
        <defs>
            <marker id="arrow-rc-blue" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#1e3a8a"/>
            </marker>
            <marker id="arrow-rc-red" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#dc2626"/>
            </marker>
        </defs>

        <!-- Cadre de fond -->
        <rect width="480" height="235" fill="#f8fafc" rx="8" stroke="#cbd5e1" stroke-width="1.5"/>

        <!-- Fils du circuit principal -->
        <!-- Boucle 1 : Générateur + K + R + C -->
        <path d="M 70 120 L 70 50 L 190 50" fill="none" stroke="#1e293b" stroke-width="2.5"/>
        <path d="M 240 50 L 375 50 L 375 180 L 70 180 L 70 120" fill="none" stroke="#1e293b" stroke-width="2.5"/>
        <!-- Branche décharge (Position 2) -->
        <path d="M 195 50 L 195 110 L 270 110 L 270 50" fill="none" stroke="#64748b" stroke-width="1.8" stroke-dasharray="4,4"/>

        <!-- Générateur Idéal de Tension E -->
        <circle cx="70" cy="120" r="19" fill="#ffffff" stroke="#1e3a8a" stroke-width="2.5"/>
        <text x="70" y="126" font-size="14" font-weight="bold" fill="#1e3a8a" text-anchor="middle">E</text>
        <text x="44" y="103" font-size="15" font-weight="bold" fill="#dc2626" text-anchor="middle">+</text>
        <text x="44" y="143" font-size="17" font-weight="bold" fill="#1e3a8a" text-anchor="middle">-</text>

        <!-- Interrupteur K à 2 positions -->
        <circle cx="195" cy="50" r="4" fill="#0f172a"/>
        <circle cx="240" cy="50" r="3.5" fill="#1e3a8a"/>
        <!-- Position 1 badge -->
        <rect x="230" y="24" width="20" height="18" rx="3" fill="#dbeafe" stroke="#93c5fd"/>
        <text x="240" y="37" font-size="11" font-weight="bold" fill="#1e40af" text-anchor="middle">(1)</text>

        <circle cx="195" cy="110" r="3.5" fill="#64748b"/>
        <!-- Position 2 badge -->
        <rect x="165" y="100" width="20" height="18" rx="3" fill="#f1f5f9" stroke="#cbd5e1"/>
        <text x="175" y="113" font-size="11" font-weight="bold" fill="#475569" text-anchor="middle">(2)</text>

        <!-- Lame de l'interrupteur vers position (1) -->
        <line x1="195" y1="50" x2="235" y2="40" stroke="#dc2626" stroke-width="2.8"/>
        <text x="210" y="26" font-size="13" font-weight="bold" fill="#0f172a" text-anchor="middle">K</text>

        <!-- Conducteur Ohmique R -->
        <rect x="275" y="38" width="60" height="24" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2.2" rx="3"/>
        <text x="305" y="55" font-size="13" font-weight="bold" fill="#1e3a8a" text-anchor="middle">R</text>

        <!-- Condensateur C -->
        <line x1="375" y1="100" x2="375" y2="110" stroke="#1e293b" stroke-width="2.5"/>
        <line x1="358" y1="110" x2="392" y2="110" stroke="#1e3a8a" stroke-width="3.2"/>
        <line x1="358" y1="120" x2="392" y2="120" stroke="#1e3a8a" stroke-width="3.2"/>
        <line x1="375" y1="120" x2="375" y2="130" stroke="#1e293b" stroke-width="2.5"/>
        <text x="408" y="119" font-size="14" font-weight="bold" fill="#1e3a8a" text-anchor="middle">C</text>

        ${showArrows ? `
        <!-- Flèche courant i -->
        <line x1="105" y1="40" x2="145" y2="40" stroke="#dc2626" stroke-width="2" marker-end="url(#arrow-rc-red)"/>
        <text x="125" y="32" font-size="12" font-weight="bold" fill="#dc2626" text-anchor="middle">i(t)</text>

        <!-- Flèche tension u_R -->
        <line x1="330" y1="23" x2="275" y2="23" stroke="#1e3a8a" stroke-width="1.8" marker-end="url(#arrow-rc-blue)"/>
        <text x="302" y="16" font-size="12" font-weight="bold" fill="#1e3a8a" text-anchor="middle">u_R(t)</text>

        <!-- Flèche tension u_C -->
        <line x1="428" y1="140" x2="428" y2="90" stroke="#1e3a8a" stroke-width="1.8" marker-end="url(#arrow-rc-blue)"/>
        <text x="450" y="118" font-size="12" font-weight="bold" fill="#1e3a8a" text-anchor="middle">u_C(t)</text>
        ` : ''}

        ${showOscillo ? `
        <!-- Oscilloscope Voie Y1 -->
        <circle cx="345" cy="50" r="3.5" fill="#8b5cf6"/>
        <line x1="345" y1="50" x2="345" y2="76" stroke="#8b5cf6" stroke-width="1.5" stroke-dasharray="3,3"/>
        <rect x="333" y="76" width="24" height="18" fill="#8b5cf6" rx="3"/>
        <text x="345" y="89" font-size="10.5" font-weight="bold" fill="#ffffff" text-anchor="middle">Y₁</text>

        <!-- Masse commune -->
        <circle cx="375" cy="155" r="3.5" fill="#047857"/>
        <line x1="375" y1="155" x2="400" y2="155" stroke="#047857" stroke-width="1.5"/>
        <line x1="400" y1="148" x2="400" y2="162" stroke="#047857" stroke-width="2"/>
        <line x1="404" y1="151" x2="404" y2="159" stroke="#047857" stroke-width="1.5"/>
        <line x1="408" y1="153" x2="408" y2="157" stroke="#047857" stroke-width="1.5"/>
        <rect x="415" y="146" width="55" height="18" rx="3" fill="#dcfce7" stroke="#86efac"/>
        <text x="442" y="159" font-size="10" font-weight="bold" fill="#166534" text-anchor="middle">⏚ أرضي</text>
        ` : ''}

        <!-- Bottom Banner -->
        <rect x="70" y="200" width="340" height="24" rx="12" fill="#eff6ff" stroke="#bfdbfe"/>
        <text x="240" y="216" font-size="11" font-weight="bold" fill="#1e40af" text-anchor="middle">الموضع (1): شحن المكثفة  |  الموضع (2): تفريغ المكثفة</text>
    </svg>
    <div class="diagram-caption">${title}</div>
</div>`;
    },

    /**
     * 2. منحنى شحن المكثفة uC(t) مع المماس وخط التقارب وثابت الزمن tau
     */
    generateRcChargingCurve: function(options = {}) {
        const { title = "الشكل 02: البيان التجريبي لتغيرات التوتر بين طرفي المكثفة $u_C = f(t)$", E = 6, tauMs = 20 } = options;
        return `
<div class="physics-diagram-wrap">
    <svg width="480" height="250" viewBox="0 0 480 250" xmlns="http://www.w3.org/2000/svg" direction="ltr" style="direction: ltr; font-family: 'Cairo', Arial, sans-serif; background: #ffffff; border-radius: 8px;">
        <defs>
            <pattern id="grid-rc" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e2e8f0" stroke-width="0.8"/>
            </pattern>
        </defs>
        <rect width="480" height="250" fill="#ffffff" rx="8" stroke="#cbd5e1" stroke-width="1.5"/>
        <rect x="65" y="25" width="375" height="160" fill="url(#grid-rc)"/>

        <!-- Axe horizontal : Temps t (ms) -->
        <line x1="65" y1="185" x2="455" y2="185" stroke="#0f172a" stroke-width="2"/>
        <polygon points="455,181 465,185 455,189" fill="#0f172a"/>
        <rect x="440" y="195" width="35" height="18" rx="3" fill="#f1f5f9"/>
        <text x="457" y="208" font-size="11" font-weight="bold" fill="#0f172a" text-anchor="middle">t (ms)</text>
        <text x="56" y="200" font-size="11" font-weight="bold" fill="#64748b" text-anchor="middle">0</text>

        <!-- Axe vertical : uC (V) -->
        <line x1="65" y1="185" x2="65" y2="15" stroke="#0f172a" stroke-width="2"/>
        <polygon points="61,15 65,5 69,15" fill="#0f172a"/>
        <rect x="15" y="8" width="45" height="18" rx="3" fill="#f1f5f9"/>
        <text x="37" y="21" font-size="11" font-weight="bold" fill="#0f172a" text-anchor="middle">u_C (V)</text>

        <!-- Asymptote horizontale E -->
        <line x1="65" y1="55" x2="440" y2="55" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="6,4"/>
        <!-- Asymptote Tag Badge -->
        <rect x="8" y="44" width="52" height="22" rx="4" fill="#fee2e2" stroke="#dc2626"/>
        <text x="34" y="59" font-size="11" font-weight="bold" fill="#dc2626" text-anchor="middle">E = ${E}V</text>

        <!-- Courbe exponentielle de charge uC = E*(1 - e^(-t/tau)) -->
        <path d="M 65 185 Q 110 100, 165 76 T 275 57 T 440 55" fill="none" stroke="#1e3a8a" stroke-width="3"/>

        <!-- Tangente à l'origine (t=0) -->
        <line x1="65" y1="185" x2="165" y2="55" stroke="#059669" stroke-width="1.8" stroke-dasharray="4,4"/>
        
        <!-- Projection de tau -->
        <line x1="165" y1="55" x2="165" y2="185" stroke="#059669" stroke-width="1.5" stroke-dasharray="3,3"/>
        <circle cx="165" cy="55" r="4" fill="#059669"/>
        <circle cx="165" cy="185" r="3" fill="#059669"/>
        <!-- Tau Badge -->
        <rect x="125" y="196" width="80" height="22" rx="4" fill="#dcfce7" stroke="#16a34a"/>
        <text x="165" y="211" font-size="11" font-weight="bold" fill="#15803d" text-anchor="middle">τ = ${tauMs} ms</text>

        <!-- Point 0.63 E -->
        <line x1="65" y1="103" x2="165" y2="103" stroke="#8b5cf6" stroke-width="1.2" stroke-dasharray="3,3"/>
        <circle cx="165" cy="103" r="3.5" fill="#8b5cf6"/>
        <!-- 0.63 E Badge -->
        <rect x="8" y="93" width="52" height="20" rx="4" fill="#f3e8ff" stroke="#9333ea"/>
        <text x="34" y="107" font-size="10" font-weight="bold" fill="#7e22ce" text-anchor="middle">0.63 E</text>

        <!-- Régimes badges -->
        <rect x="65" y="225" width="120" height="18" rx="4" fill="#dbeafe" stroke="#93c5fd"/>
        <text x="125" y="238" font-size="10" font-weight="bold" fill="#1e40af" text-anchor="middle">نظام انتقالي (0 → 5τ)</text>
        <rect x="270" y="225" width="165" height="18" rx="4" fill="#dcfce7" stroke="#86efac"/>
        <text x="352" y="238" font-size="10" font-weight="bold" fill="#166534" text-anchor="middle">نظام دائم (t ≥ 5τ)</text>
    </svg>
    <div class="diagram-caption">${title}</div>
</div>`;
    },

    /**
     * 3. دارة كهربائية RL (وشيعة وناقل أومي ومولد)
     */
    generateRlCircuit: function(options = {}) {
        const { title = "الشكل 01: الدارة الكهربائية لدراسة ثنائي القطب $RL$ وإقامة التيار" } = options;
        return `
<div class="physics-diagram-wrap">
    <svg width="480" height="235" viewBox="0 0 480 235" xmlns="http://www.w3.org/2000/svg" direction="ltr" style="direction: ltr; font-family: 'Cairo', Arial, sans-serif; background: #ffffff; border-radius: 8px;">
        <defs>
            <marker id="arrow-rl-red" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#dc2626"/>
            </marker>
        </defs>
        <rect width="480" height="235" fill="#f8fafc" rx="8" stroke="#cbd5e1" stroke-width="1.5"/>

        <!-- Fils du circuit -->
        <path d="M 70 115 L 70 50 L 400 50 L 400 175 L 70 175 L 70 115" fill="none" stroke="#1e293b" stroke-width="2.5"/>

        <!-- Générateur E -->
        <circle cx="70" cy="115" r="19" fill="#ffffff" stroke="#1e3a8a" stroke-width="2.5"/>
        <text x="70" y="121" font-size="14" font-weight="bold" fill="#1e3a8a" text-anchor="middle">E</text>
        <text x="44" y="98" font-size="15" font-weight="bold" fill="#dc2626" text-anchor="middle">+</text>
        <text x="44" y="138" font-size="17" font-weight="bold" fill="#1e3a8a" text-anchor="middle">-</text>

        <!-- Interrupteur K -->
        <circle cx="130" cy="50" r="3.5" fill="#0f172a"/>
        <circle cx="170" cy="50" r="3.5" fill="#0f172a"/>
        <line x1="130" y1="50" x2="165" y2="37" stroke="#dc2626" stroke-width="2.8"/>
        <text x="148" y="28" font-size="13" font-weight="bold" fill="#0f172a" text-anchor="middle">K</text>

        <!-- Bobine (L, r) -->
        <path d="M 215 50 C 220 32, 230 32, 235 50 C 240 32, 250 32, 255 50 C 260 32, 270 32, 275 50 C 280 32, 290 32, 295 50" fill="none" stroke="#1e3a8a" stroke-width="3"/>
        <rect x="210" y="24" width="90" height="36" fill="none" stroke="#94a3b8" stroke-width="1" stroke-dasharray="3,3" rx="4"/>
        <rect x="215" y="10" width="80" height="18" rx="3" fill="#dbeafe" stroke="#bfdbfe"/>
        <text x="255" y="23" font-size="10.5" font-weight="bold" fill="#1e3a8a" text-anchor="middle">وشيعة (L, r)</text>

        <!-- Conducteur Ohmique R -->
        <rect x="375" y="90" width="50" height="40" fill="#eff6ff" stroke="#1e3a8a" stroke-width="2.2" rx="3"/>
        <text x="400" y="115" font-size="13" font-weight="bold" fill="#1e3a8a" text-anchor="middle">R</text>

        <!-- Diode de roue libre (branche parallèle) -->
        <line x1="195" y1="50" x2="195" y2="175" stroke="#64748b" stroke-width="1.8" stroke-dasharray="4,4"/>
        <polygon points="195,100 185,120 205,120" fill="#64748b"/>
        <line x1="185" y1="100" x2="205" y2="100" stroke="#64748b" stroke-width="2"/>
        <text x="170" y="115" font-size="11" font-weight="bold" fill="#64748b" text-anchor="middle">D</text>

        <!-- Flèche courant i -->
        <line x1="95" y1="38" x2="122" y2="38" stroke="#dc2626" stroke-width="2" marker-end="url(#arrow-rl-red)"/>
        <text x="108" y="30" font-size="11" font-weight="bold" fill="#dc2626" text-anchor="middle">i(t)</text>
        
        <!-- Bottom Banner -->
        <rect x="70" y="200" width="340" height="24" rx="12" fill="#eff6ff" stroke="#bfdbfe"/>
        <text x="240" y="216" font-size="11" font-weight="bold" fill="#1e40af" text-anchor="middle">دارة إقامة التيار في ثنائي القطب RL بواسطة صمام ثنائي D</text>
    </svg>
    <div class="diagram-caption">${title}</div>
</div>`;
    },

    /**
     * 4. حركة قذيفة في حقل الجاذبية
     */
    generateProjectileCurve: function(options = {}) {
        const { title = "الشكل 01: مسار حركة القذيفة في المعلم $(O, \\vec{i}, \\vec{j})$ وتحديد الشروط الابتدائية", v0 = 15, alpha = 30, h = 1.8 } = options;
        return `
<div class="physics-diagram-wrap">
    <svg width="480" height="250" viewBox="0 0 480 250" xmlns="http://www.w3.org/2000/svg" direction="ltr" style="direction: ltr; font-family: 'Cairo', Arial, sans-serif; background: #ffffff; border-radius: 8px;">
        <defs>
            <marker id="arrow-proj-black" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0f172a"/>
            </marker>
            <marker id="arrow-proj-red" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#dc2626"/>
            </marker>
            <marker id="arrow-proj-blue" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#2563eb"/>
            </marker>
        </defs>

        <rect width="480" height="250" fill="#f8fafc" rx="8" stroke="#cbd5e1" stroke-width="1.5"/>

        <!-- Sol -->
        <rect x="35" y="195" width="415" height="6" fill="#cbd5e1"/>
        <line x1="35" y1="195" x2="450" y2="195" stroke="#475569" stroke-width="2"/>

        <!-- Axes (Ox, Oy) -->
        <line x1="55" y1="195" x2="450" y2="195" stroke="#0f172a" stroke-width="2" marker-end="url(#arrow-proj-black)"/>
        <rect x="435" y="205" width="35" height="18" rx="3" fill="#f1f5f9"/>
        <text x="452" y="218" font-size="11" font-weight="bold" fill="#0f172a" text-anchor="middle">x (m)</text>
        <text x="48" y="210" font-size="12" font-weight="bold" fill="#0f172a" text-anchor="middle">O</text>

        <line x1="55" y1="195" x2="55" y2="15" stroke="#0f172a" stroke-width="2" marker-end="url(#arrow-proj-black)"/>
        <rect x="15" y="8" width="35" height="18" rx="3" fill="#f1f5f9"/>
        <text x="32" y="21" font-size="11" font-weight="bold" fill="#0f172a" text-anchor="middle">y (m)</text>

        <!-- Vecteurs unitaires i et j -->
        <line x1="55" y1="195" x2="90" y2="195" stroke="#2563eb" stroke-width="2.5" marker-end="url(#arrow-proj-blue)"/>
        <text x="75" y="188" font-size="11" font-weight="bold" fill="#2563eb" text-anchor="middle">i⃗</text>
        <line x1="55" y1="195" x2="55" y2="160" stroke="#2563eb" stroke-width="2.5" marker-end="url(#arrow-proj-blue)"/>
        <text x="42" y="175" font-size="11" font-weight="bold" fill="#2563eb" text-anchor="middle">j⃗</text>

        <!-- Point de départ M0 (hauteur h) -->
        <circle cx="55" cy="145" r="4.5" fill="#dc2626"/>
        <rect x="5" y="135" width="46" height="20" rx="3" fill="#fee2e2" stroke="#dc2626"/>
        <text x="28" y="149" font-size="10" font-weight="bold" fill="#dc2626" text-anchor="middle">h=${h}m</text>

        <!-- Vecteur Vitesse initiale v0 -->
        <line x1="55" y1="145" x2="120" y2="88" stroke="#dc2626" stroke-width="2.8" marker-end="url(#arrow-proj-red)"/>
        <text x="120" y="78" font-size="13" font-weight="bold" fill="#dc2626" text-anchor="middle">v⃗₀</text>

        <!-- Angle alpha -->
        <line x1="55" y1="145" x2="120" y2="145" stroke="#64748b" stroke-width="1.2" stroke-dasharray="3,3"/>
        <path d="M 85 145 A 30 30 0 0 0 79 122" fill="none" stroke="#dc2626" stroke-width="1.5"/>
        <text x="95" y="136" font-size="11" font-weight="bold" fill="#dc2626" text-anchor="middle">α=${alpha}°</text>

        <!-- Trajectoire Parabolique y(x) -->
        <path d="M 55 145 Q 185 18, 390 195" fill="none" stroke="#1e3a8a" stroke-width="3"/>

        <!-- Sommet de la trajectoire (S) -->
        <circle cx="185" cy="58" r="4" fill="#047857"/>
        <rect x="155" y="32" width="60" height="20" rx="4" fill="#047857"/>
        <text x="185" y="46" font-size="11" font-weight="bold" fill="#ffffff" text-anchor="middle">الذروة (S)</text>

        <line x1="185" y1="58" x2="55" y2="58" stroke="#047857" stroke-width="1.2" stroke-dasharray="3,3"/>
        <rect x="18" y="48" width="32" height="18" rx="3" fill="#dcfce7" stroke="#16a34a"/>
        <text x="34" y="61" font-size="10" font-weight="bold" fill="#166534" text-anchor="middle">y_S</text>

        <line x1="185" y1="58" x2="185" y2="195" stroke="#047857" stroke-width="1.2" stroke-dasharray="3,3"/>
        <rect x="170" y="205" width="30" height="18" rx="3" fill="#dcfce7" stroke="#16a34a"/>
        <text x="185" y="218" font-size="10" font-weight="bold" fill="#166534" text-anchor="middle">x_S</text>

        <!-- Point de chute / Portée (P) -->
        <circle cx="390" cy="195" r="4.5" fill="#b91c1c"/>
        <rect x="365" y="205" width="55" height="20" rx="4" fill="#b91c1c"/>
        <text x="392" y="219" font-size="11" font-weight="bold" fill="#ffffff" text-anchor="middle">المدى (P)</text>

        <!-- Vecteur Pesanteur g -->
        <line x1="300" y1="50" x2="300" y2="85" stroke="#0f172a" stroke-width="2.2" marker-end="url(#arrow-proj-black)"/>
        <rect x="310" y="60" width="24" height="18" rx="3" fill="#ffffff" stroke="#cbd5e1"/>
        <text x="322" y="73" font-size="11" font-weight="bold" fill="#0f172a" text-anchor="middle">g⃗</text>
    </svg>
    <div class="diagram-caption">${title}</div>
</div>`;
    },

    /**
     * 5. تركيب تجريبي للمعايرة الـ pH-مترية (Two-zone Clean Layout)
     */
    generateTitrationSetup: function(options = {}) {
        const { title = "الشكل 01: التركيب التجريبي للمعايرة الـ pH-مترية" } = options;
        return `
<div class="physics-diagram-wrap">
    <svg width="490" height="260" viewBox="0 0 490 260" xmlns="http://www.w3.org/2000/svg" direction="ltr" style="direction: ltr; font-family: 'Cairo', Arial, sans-serif; background: #ffffff; border-radius: 8px;">
        <rect width="490" height="260" fill="#f8fafc" rx="8" stroke="#cbd5e1" stroke-width="1.5"/>

        <!-- ══════════ ZONE GAUCHE : APPAREILLAGE EXPERIMENTAL ══════════ -->
        <!-- Support statif -->
        <rect x="25" y="235" width="90" height="10" fill="#475569" rx="2"/>
        <line x1="45" y1="235" x2="45" y2="25" stroke="#475569" stroke-width="6"/>

        <!-- Pinces du support -->
        <rect x="43" y="65" width="60" height="5" fill="#64748b"/>
        <rect x="43" y="150" width="60" height="5" fill="#64748b"/>

        <!-- Burette graduée -->
        <rect x="95" y="25" width="16" height="115" fill="#f1f5f9" stroke="#0284c7" stroke-width="1.8" rx="2"/>
        <line x1="95" y1="40" x2="103" y2="40" stroke="#0284c7" stroke-width="1"/>
        <line x1="95" y1="55" x2="103" y2="55" stroke="#0284c7" stroke-width="1"/>
        <line x1="95" y1="70" x2="103" y2="70" stroke="#0284c7" stroke-width="1"/>
        <line x1="95" y1="85" x2="103" y2="85" stroke="#0284c7" stroke-width="1"/>
        <line x1="95" y1="100" x2="103" y2="100" stroke="#0284c7" stroke-width="1"/>
        <line x1="95" y1="115" x2="103" y2="115" stroke="#0284c7" stroke-width="1"/>
        <rect x="96" y="55" width="14" height="85" fill="#bae6fd" opacity="0.7"/>
        <polygon points="99,140 107,140 103,150" fill="#0284c7"/>
        <circle cx="110" cy="143" r="4" fill="#0f172a"/>
        <!-- Badge 1 pin -->
        <circle cx="125" cy="55" r="10" fill="#0284c7"/>
        <text x="125" y="59" font-size="11" font-weight="bold" fill="#ffffff" text-anchor="middle">❶</text>

        <!-- Bécher -->
        <path d="M 80 155 L 80 205 Q 80 210 85 210 L 140 210 Q 145 210 145 205 L 145 155" fill="#ffffff" stroke="#1e3a8a" stroke-width="2"/>
        <path d="M 81 170 L 81 205 Q 81 209 85 209 L 140 209 Q 144 209 144 205 L 144 170 Z" fill="#fed7aa" opacity="0.6"/>
        <rect x="103" y="200" width="18" height="6" fill="#475569" rx="3"/>
        <!-- Badge 2 pin -->
        <circle cx="65" cy="175" r="10" fill="#c2410c"/>
        <text x="65" y="179" font-size="11" font-weight="bold" fill="#ffffff" text-anchor="middle">❷</text>

        <!-- Sonde pH-mètre -->
        <rect x="115" y="125" width="8" height="65" fill="#334155" rx="2"/>
        <circle cx="119" cy="190" r="4" fill="#93c5fd" stroke="#334155"/>
        <!-- Badge 3 pin -->
        <circle cx="138" cy="135" r="10" fill="#047857"/>
        <text x="138" y="139" font-size="11" font-weight="bold" fill="#ffffff" text-anchor="middle">❸</text>

        <!-- Câble sonde vers pH-mètre -->
        <path d="M 119 125 Q 170 80 230 70" fill="none" stroke="#334155" stroke-width="2" stroke-dasharray="3,2"/>

        <!-- Agitateur magnétique -->
        <rect x="70" y="210" width="85" height="18" fill="#1e293b" rx="4"/>
        <circle cx="140" cy="219" r="3.5" fill="#22c55e"/>
        <!-- Badge 4 pin -->
        <circle cx="170" cy="219" r="10" fill="#475569"/>
        <text x="170" y="223" font-size="11" font-weight="bold" fill="#ffffff" text-anchor="middle">❹</text>

        <!-- ══════════ ZONE DROITE : APPAREIL DIGITAL & LEGENDE ══════════ -->
        <!-- Appareil pH-mètre numérique -->
        <rect x="230" y="20" width="245" height="85" fill="#ffffff" stroke="#047857" stroke-width="2" rx="8"/>
        <rect x="245" y="32" width="215" height="38" fill="#0f172a" rx="4"/>
        <text x="352" y="58" font-size="18" font-weight="bold" fill="#22c55e" font-family="monospace" text-anchor="middle">pH = 7.00</text>
        <text x="352" y="92" font-size="12" font-weight="bold" fill="#047857" text-anchor="middle">جهاز قياس الـ pH-mètre الرقمي</text>

        <!-- Tableau des Légendes officiel -->
        <rect x="230" y="115" width="245" height="130" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5" rx="8"/>
        <rect x="230" y="115" width="245" height="26" fill="#f1f5f9" rx="8"/>
        <text x="352" y="132" font-size="11" font-weight="bold" fill="#1e3a8a" text-anchor="middle">📋 البيانات التوضيحية للتركيب</text>

        <g font-size="10.5" font-weight="bold">
            <!-- 1 -->
            <circle cx="248" cy="155" r="8" fill="#0284c7"/>
            <text x="248" y="159" font-size="9" fill="#ffffff" text-anchor="middle">❶</text>
            <text x="264" y="159" fill="#0284c7" text-anchor="start">سحاحة مدرجة (المحلول المعايِر)</text>

            <!-- 2 -->
            <circle cx="248" cy="178" r="8" fill="#c2410c"/>
            <text x="248" y="182" font-size="9" fill="#ffffff" text-anchor="middle">❷</text>
            <text x="264" y="182" fill="#c2410c" text-anchor="start">بيشر به المحلول المعايَر</text>

            <!-- 3 -->
            <circle cx="248" cy="201" r="8" fill="#047857"/>
            <text x="248" y="205" font-size="9" fill="#ffffff" text-anchor="middle">❸</text>
            <text x="264" y="205" fill="#047857" text-anchor="start">مسبار جهاز الـ pH-متر الزجاجي</text>

            <!-- 4 -->
            <circle cx="248" cy="224" r="8" fill="#475569"/>
            <text x="248" y="228" font-size="9" fill="#ffffff" text-anchor="middle">❹</text>
            <text x="264" y="228" fill="#475569" text-anchor="start">مخلاط مغناطيسي مع قضيب</text>
        </g>
    </svg>
    <div class="diagram-caption">${title}</div>
</div>`;
    },

    /**
     * 6. منحنى المعايرة الـ pH-مترية مع نقطة التكافؤ وطريقة المماسات المتوازية
     */
    generateTitrationPhCurve: function(options = {}) {
        const { title = "الشكل 02: منحنى المعايرة $pH = f(V_b)$ وتحديد نقطة التكافؤ $E$ بطريقة المماسات المتوازية", VbE = 12.5, pHE = 8.4, pKa = 4.8 } = options;
        return `
<div class="physics-diagram-wrap">
    <svg width="480" height="260" viewBox="0 0 480 260" xmlns="http://www.w3.org/2000/svg" direction="ltr" style="direction: ltr; font-family: 'Cairo', Arial, sans-serif; background: #ffffff; border-radius: 8px;">
        <defs>
            <pattern id="grid-ph" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e2e8f0" stroke-width="0.8"/>
            </pattern>
        </defs>
        <rect width="480" height="260" fill="#ffffff" rx="8" stroke="#cbd5e1" stroke-width="1.5"/>
        <rect x="60" y="20" width="390" height="180" fill="url(#grid-ph)"/>

        <!-- Axes -->
        <line x1="60" y1="200" x2="460" y2="200" stroke="#0f172a" stroke-width="2"/>
        <polygon points="460,196 470,200 460,204" fill="#0f172a"/>
        <rect x="440" y="210" width="35" height="18" rx="3" fill="#f1f5f9"/>
        <text x="457" y="223" font-size="11" font-weight="bold" fill="#0f172a" text-anchor="middle">V_b (mL)</text>
        <text x="50" y="212" font-size="11" font-weight="bold" fill="#64748b" text-anchor="middle">0</text>

        <line x1="60" y1="200" x2="60" y2="10" stroke="#0f172a" stroke-width="2"/>
        <polygon points="56,10 60,2 64,10" fill="#0f172a"/>
        <rect x="15" y="8" width="35" height="18" rx="3" fill="#f1f5f9"/>
        <text x="32" y="21" font-size="11" font-weight="bold" fill="#0f172a" text-anchor="middle">pH</text>
        <text x="45" y="38" font-size="10" font-weight="bold" fill="#64748b" text-anchor="middle">14</text>
        <text x="45" y="112" font-size="10" font-weight="bold" fill="#64748b" text-anchor="middle">7</text>

        <!-- Courbe pH = f(Vb) (Sigmoïde) -->
        <path d="M 60 165 C 145 155, 205 145, 230 110 C 240 70, 260 45, 420 40" fill="none" stroke="#1e3a8a" stroke-width="3"/>

        <!-- Tangente 1 (en bas) -->
        <line x1="145" y1="175" x2="275" y2="120" stroke="#059669" stroke-width="1.5" stroke-dasharray="4,3"/>
        <!-- Tangente 2 (en haut, parallèle) -->
        <line x1="175" y1="100" x2="305" y2="45" stroke="#059669" stroke-width="1.5" stroke-dasharray="4,3"/>
        <!-- Droite médiane équidistante -->
        <line x1="160" y1="137" x2="290" y2="82" stroke="#dc2626" stroke-width="1.8"/>

        <!-- Point d'Équivalence E(VbE, pHE) -->
        <circle cx="230" cy="100" r="4.5" fill="#dc2626"/>
        <!-- Equivalence Badge -->
        <rect x="245" y="88" width="115" height="24" rx="4" fill="#dc2626"/>
        <text x="302" y="104" font-size="11" font-weight="bold" fill="#ffffff" text-anchor="middle">نقطة التكافؤ E</text>

        <!-- Projections de E -->
        <line x1="230" y1="100" x2="230" y2="200" stroke="#dc2626" stroke-width="1.5" stroke-dasharray="3,3"/>
        <circle cx="230" cy="200" r="3" fill="#dc2626"/>
        <!-- VbE Badge -->
        <rect x="195" y="210" width="70" height="22" rx="4" fill="#fee2e2" stroke="#dc2626"/>
        <text x="230" y="225" font-size="11" font-weight="bold" fill="#dc2626" text-anchor="middle">V_bE = ${VbE} mL</text>

        <line x1="230" y1="100" x2="60" y2="100" stroke="#dc2626" stroke-width="1.5" stroke-dasharray="3,3"/>
        <!-- pHE Badge -->
        <rect x="5" y="89" width="50" height="22" rx="4" fill="#fee2e2" stroke="#dc2626"/>
        <text x="30" y="104" font-size="10.5" font-weight="bold" fill="#dc2626" text-anchor="middle">pH_E=${pHE}</text>

        <!-- Point de demi-équivalence (VbE/2, pKa) -->
        <line x1="145" y1="145" x2="145" y2="200" stroke="#8b5cf6" stroke-width="1.2" stroke-dasharray="3,3"/>
        <circle cx="145" cy="145" r="3.5" fill="#8b5cf6"/>
        <rect x="120" y="210" width="50" height="20" rx="3" fill="#f3e8ff" stroke="#a855f7"/>
        <text x="145" y="224" font-size="10" font-weight="bold" fill="#7e22ce" text-anchor="middle">V_bE / 2</text>

        <line x1="145" y1="145" x2="60" y2="145" stroke="#8b5cf6" stroke-width="1.2" stroke-dasharray="3,3"/>
        <rect x="5" y="134" width="50" height="22" rx="4" fill="#f3e8ff" stroke="#a855f7"/>
        <text x="30" y="149" font-size="10" font-weight="bold" fill="#7e22ce" text-anchor="middle">pK_a=${pKa}</text>
    </svg>
    <div class="diagram-caption">${title}</div>
</div>`;
    },

    /**
     * 7. منحنى التناقص الإشعاعي N(t) مع زمن نصف العمر t1/2
     */
    generateNuclearDecayCurve: function(options = {}) {
        const { title = "الشكل 01: قانون التناقص الإشعاعي $N(t) = N_0 \\cdot e^{-\\lambda t}$ وتحديد زمن نصف العمر $t_{1/2}$", halfLifeYears = 5730 } = options;
        return `
<div class="physics-diagram-wrap">
    <svg width="480" height="250" viewBox="0 0 480 250" xmlns="http://www.w3.org/2000/svg" direction="ltr" style="direction: ltr; font-family: 'Cairo', Arial, sans-serif; background: #ffffff; border-radius: 8px;">
        <defs>
            <pattern id="grid-nuc" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e2e8f0" stroke-width="0.8"/>
            </pattern>
        </defs>
        <rect width="480" height="250" fill="#ffffff" rx="8" stroke="#cbd5e1" stroke-width="1.5"/>
        <rect x="65" y="20" width="380" height="175" fill="url(#grid-nuc)"/>

        <!-- Axes -->
        <line x1="65" y1="195" x2="455" y2="195" stroke="#0f172a" stroke-width="2"/>
        <polygon points="455,191 465,195 455,199" fill="#0f172a"/>
        <rect x="440" y="205" width="35" height="18" rx="3" fill="#f1f5f9"/>
        <text x="457" y="218" font-size="11" font-weight="bold" fill="#0f172a" text-anchor="middle">t (ans)</text>
        <text x="56" y="210" font-size="11" font-weight="bold" fill="#64748b" text-anchor="middle">0</text>

        <line x1="65" y1="195" x2="65" y2="10" stroke="#0f172a" stroke-width="2"/>
        <polygon points="61,10 65,2 69,10" fill="#0f172a"/>
        <rect x="15" y="8" width="40" height="18" rx="3" fill="#f1f5f9"/>
        <text x="35" y="21" font-size="11" font-weight="bold" fill="#0f172a" text-anchor="middle">N(t)</text>

        <!-- Valeur N0 initiale -->
        <circle cx="65" cy="45" r="4" fill="#dc2626"/>
        <rect x="15" y="34" width="40" height="22" rx="4" fill="#fee2e2" stroke="#dc2626"/>
        <text x="35" y="49" font-size="12" font-weight="bold" fill="#dc2626" text-anchor="middle">N₀</text>

        <!-- Courbe de décroissance exponentielle N(t) -->
        <path d="M 65 45 Q 125 115, 175 145 T 285 178 T 420 184" fill="none" stroke="#1e3a8a" stroke-width="3"/>

        <!-- Tangente à l'origine -->
        <line x1="65" y1="45" x2="225" y2="195" stroke="#059669" stroke-width="1.5" stroke-dasharray="4,4"/>
        <rect x="205" y="205" width="45" height="18" rx="3" fill="#dcfce7" stroke="#16a34a"/>
        <text x="227" y="218" font-size="10" font-weight="bold" fill="#059669" text-anchor="middle">τ = 1/λ</text>

        <!-- Point N0 / 2 -> t1/2 -->
        <line x1="65" y1="120" x2="160" y2="120" stroke="#dc2626" stroke-width="1.3" stroke-dasharray="3,3"/>
        <rect x="15" y="109" width="40" height="22" rx="4" fill="#fee2e2" stroke="#dc2626"/>
        <text x="35" y="124" font-size="11" font-weight="bold" fill="#dc2626" text-anchor="middle">N₀ / 2</text>
        <circle cx="160" cy="120" r="4" fill="#dc2626"/>
        <line x1="160" y1="120" x2="160" y2="195" stroke="#dc2626" stroke-width="1.5" stroke-dasharray="3,3"/>
        <rect x="110" y="205" width="90" height="22" rx="4" fill="#fee2e2" stroke="#dc2626"/>
        <text x="155" y="220" font-size="10.5" font-weight="bold" fill="#dc2626" text-anchor="middle">t₁/₂ = ${halfLifeYears} a</text>

        <!-- Point N0 / 4 -> 2*t1/2 -->
        <line x1="65" y1="157" x2="255" y2="157" stroke="#8b5cf6" stroke-width="1.2" stroke-dasharray="3,3"/>
        <rect x="15" y="147" width="40" height="20" rx="3" fill="#f3e8ff" stroke="#a855f7"/>
        <text x="35" y="161" font-size="10" font-weight="bold" fill="#7e22ce" text-anchor="middle">N₀ / 4</text>
        <circle cx="255" cy="157" r="3.5" fill="#8b5cf6"/>
        <line x1="255" y1="157" x2="255" y2="195" stroke="#8b5cf6" stroke-width="1.2" stroke-dasharray="3,3"/>
        <rect x="235" y="205" width="40" height="18" rx="3" fill="#f3e8ff" stroke="#a855f7"/>
        <text x="255" y="218" font-size="10" font-weight="bold" fill="#7e22ce" text-anchor="middle">2 t₁/₂</text>
    </svg>
    <div class="diagram-caption">${title}</div>
</div>`;
    },

    /**
     * 8. منحنى تقدم التفاعل الكيميائي x(t) وزمن نصف التفاعل t1/2
     */
    generateReactionKineticsCurve: function(options = {}) {
        const { title = "الشكل 01: متابعة تطور تقدم التفاعل $x = f(t)$ وتحديد السرعة الابتدائية $v_0$ وزمن نصف التفاعل $t_{1/2}$" } = options;
        return `
<div class="physics-diagram-wrap">
    <svg width="480" height="250" viewBox="0 0 480 250" xmlns="http://www.w3.org/2000/svg" direction="ltr" style="direction: ltr; font-family: 'Cairo', Arial, sans-serif; background: #ffffff; border-radius: 8px;">
        <defs>
            <pattern id="grid-kin" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#e2e8f0" stroke-width="0.8"/>
            </pattern>
        </defs>
        <rect width="480" height="250" fill="#ffffff" rx="8" stroke="#cbd5e1" stroke-width="1.5"/>
        <rect x="65" y="20" width="380" height="175" fill="url(#grid-kin)"/>

        <!-- Axes -->
        <line x1="65" y1="195" x2="455" y2="195" stroke="#0f172a" stroke-width="2"/>
        <polygon points="455,191 465,195 455,199" fill="#0f172a"/>
        <rect x="435" y="205" width="40" height="18" rx="3" fill="#f1f5f9"/>
        <text x="455" y="218" font-size="11" font-weight="bold" fill="#0f172a" text-anchor="middle">t (min)</text>
        <text x="56" y="210" font-size="11" font-weight="bold" fill="#64748b" text-anchor="middle">0</text>

        <line x1="65" y1="195" x2="65" y2="10" stroke="#0f172a" stroke-width="2"/>
        <polygon points="61,10 65,2 69,10" fill="#0f172a"/>
        <rect x="10" y="8" width="50" height="18" rx="3" fill="#f1f5f9"/>
        <text x="35" y="21" font-size="10.5" font-weight="bold" fill="#0f172a" text-anchor="middle">x (mmol)</text>

        <!-- Asymptote x_max -->
        <line x1="65" y1="50" x2="430" y2="50" stroke="#dc2626" stroke-width="1.8" stroke-dasharray="5,4"/>
        <rect x="10" y="39" width="48" height="22" rx="4" fill="#fee2e2" stroke="#dc2626"/>
        <text x="34" y="54" font-size="11" font-weight="bold" fill="#dc2626" text-anchor="middle">x_max</text>

        <!-- Courbe cinétique x(t) -->
        <path d="M 65 195 Q 105 105, 155 75 T 265 52 T 420 50" fill="none" stroke="#1e3a8a" stroke-width="3"/>

        <!-- Tangente à l'origine -->
        <line x1="65" y1="195" x2="185" y2="25" stroke="#059669" stroke-width="2" stroke-dasharray="4,4"/>
        <rect x="190" y="25" width="130" height="22" rx="4" fill="#dcfce7" stroke="#16a34a"/>
        <text x="255" y="40" font-size="10.5" font-weight="bold" fill="#059669" text-anchor="middle">المماس عند t=0 (السرعة v₀)</text>

        <!-- Point x_f / 2 -> t1/2 -->
        <line x1="65" y1="122" x2="126" y2="122" stroke="#8b5cf6" stroke-width="1.3" stroke-dasharray="3,3"/>
        <rect x="10" y="111" width="48" height="22" rx="4" fill="#f3e8ff" stroke="#a855f7"/>
        <text x="34" y="126" font-size="10.5" font-weight="bold" fill="#7e22ce" text-anchor="middle">x_f / 2</text>
        <circle cx="126" cy="122" r="4" fill="#8b5cf6"/>
        <line x1="126" y1="122" x2="126" y2="195" stroke="#8b5cf6" stroke-width="1.5" stroke-dasharray="3,3"/>
        <rect x="105" y="205" width="45" height="22" rx="4" fill="#f3e8ff" stroke="#a855f7"/>
        <text x="127" y="220" font-size="11" font-weight="bold" fill="#7e22ce" text-anchor="middle">t₁/₂</text>
    </svg>
    <div class="diagram-caption">${title}</div>
</div>`;
    },

    /**
     * 9. تركيب المعايرة عن طريق قياس الناقلية (Two-zone Clean Layout)
     */
    generateConductivitySetup: function(options = {}) {
        const { title = "الشكل 01: التركيب التجريبي للمعايرة عن طريق قياس الناقلية النوعية σ" } = options;
        return `
<div class="physics-diagram-wrap">
    <svg width="490" height="260" viewBox="0 0 490 260" xmlns="http://www.w3.org/2000/svg" direction="ltr" style="direction: ltr; font-family: 'Cairo', Arial, sans-serif; background: #ffffff; border-radius: 8px;">
        <rect width="490" height="260" fill="#f8fafc" rx="8" stroke="#cbd5e1" stroke-width="1.5"/>

        <!-- ══════════ ZONE GAUCHE : APPAREILLAGE EXPERIMENTAL ══════════ -->
        <!-- Support métallique -->
        <rect x="25" y="235" width="90" height="10" fill="#475569" rx="3"/>
        <rect x="45" y="25" width="7" height="210" fill="#64748b"/>
        
        <!-- Pince et Burette graduée -->
        <rect x="45" y="60" width="35" height="6" fill="#334155" rx="2"/>
        <rect x="78" y="20" width="14" height="120" fill="#f0f9ff" stroke="#0284c7" stroke-width="1.8" rx="2"/>
        <path d="M 78 140 L 83 154 L 87 154 L 92 140 Z" fill="#f0f9ff" stroke="#0284c7" stroke-width="1.5"/>
        <circle cx="85" cy="146" r="3" fill="#dc2626"/>
        <!-- Badge 1 pin -->
        <circle cx="108" cy="50" r="10" fill="#0284c7"/>
        <text x="108" y="54" font-size="11" font-weight="bold" fill="#ffffff" text-anchor="middle">❶</text>

        <!-- Bécher -->
        <path d="M 68 145 L 70 205 Q 70 207 73 207 L 145 207 Q 148 207 148 205 L 150 145" fill="none" stroke="#475569" stroke-width="2"/>
        <rect x="71" y="165" width="76" height="42" fill="#e0f2fe" opacity="0.8"/>
        <!-- Barreau aimanté -->
        <rect x="98" y="200" width="20" height="5" fill="#ef4444" rx="2"/>
        <!-- Badge 2 pin -->
        <circle cx="55" cy="175" r="10" fill="#1e3a8a"/>
        <text x="55" y="179" font-size="11" font-weight="bold" fill="#ffffff" text-anchor="middle">❷</text>

        <!-- Sonde de conductimétrie -->
        <rect x="112" y="120" width="8" height="65" fill="#334155" rx="2"/>
        <rect x="108" y="172" width="16" height="15" fill="#0284c7" opacity="0.3" stroke="#0284c7" stroke-width="1.5"/>
        <line x1="110" y1="175" x2="110" y2="184" stroke="#0f172a" stroke-width="2"/>
        <line x1="122" y1="175" x2="122" y2="184" stroke="#0f172a" stroke-width="2"/>
        <!-- Badge 3 pin -->
        <circle cx="135" cy="130" r="10" fill="#0284c7"/>
        <text x="135" y="134" font-size="11" font-weight="bold" fill="#ffffff" text-anchor="middle">❸</text>

        <!-- Câbles vers Conductimètre -->
        <path d="M 116 120 C 116 80, 180 60, 230 60" fill="none" stroke="#0f172a" stroke-width="2" stroke-dasharray="3,2"/>

        <!-- Agitateur Magnétique -->
        <rect x="60" y="210" width="105" height="24" fill="#1e293b" rx="4"/>
        <circle cx="95" cy="222" r="3.5" fill="#3b82f6"/>
        <circle cx="130" cy="222" r="3.5" fill="#10b981"/>
        <!-- Badge 4 pin -->
        <circle cx="180" cy="222" r="10" fill="#475569"/>
        <text x="180" y="226" font-size="11" font-weight="bold" fill="#ffffff" text-anchor="middle">❹</text>

        <!-- ══════════ ZONE DROITE : APPAREIL DIGITAL & LEGENDE ══════════ -->
        <!-- Appareil Conductimètre Digital -->
        <rect x="230" y="20" width="245" height="85" fill="#ffffff" stroke="#1e3a8a" stroke-width="2" rx="8"/>
        <rect x="245" y="32" width="215" height="38" fill="#0f172a" rx="4"/>
        <text x="352" y="58" font-size="18" font-weight="bold" fill="#22c55e" font-family="monospace" text-anchor="middle">1.425 mS/cm</text>
        <text x="352" y="92" font-size="12" font-weight="bold" fill="#1e3a8a" text-anchor="middle">جهاز قياس الناقلية (Conductimètre)</text>

        <!-- Tableau des Légendes officiel -->
        <rect x="230" y="115" width="245" height="130" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5" rx="8"/>
        <rect x="230" y="115" width="245" height="26" fill="#f1f5f9" rx="8"/>
        <text x="352" y="132" font-size="11" font-weight="bold" fill="#1e3a8a" text-anchor="middle">📋 البيانات التوضيحية للتركيب</text>

        <g font-size="10.5" font-weight="bold">
            <!-- 1 -->
            <circle cx="248" cy="155" r="8" fill="#0284c7"/>
            <text x="248" y="159" font-size="9" fill="#ffffff" text-anchor="middle">❶</text>
            <text x="264" y="159" fill="#0284c7" text-anchor="start">سحاحة مدرجة (المحلول المعايِر)</text>

            <!-- 2 -->
            <circle cx="248" cy="178" r="8" fill="#1e3a8a"/>
            <text x="248" y="182" font-size="9" fill="#ffffff" text-anchor="middle">❷</text>
            <text x="264" y="182" fill="#1e3a8a" text-anchor="start">بيشر به المحلول المعايَر</text>

            <!-- 3 -->
            <circle cx="248" cy="201" r="8" fill="#0284c7"/>
            <text x="248" y="205" font-size="9" fill="#ffffff" text-anchor="middle">❸</text>
            <text x="264" y="205" fill="#0284c7" text-anchor="start">خلية قياس الناقلية (صفيحتا البلاتين)</text>

            <!-- 4 -->
            <circle cx="248" cy="224" r="8" fill="#475569"/>
            <text x="248" y="228" font-size="9" fill="#ffffff" text-anchor="middle">❹</text>
            <text x="264" y="228" fill="#475569" text-anchor="start">مخلاط مغناطيسي مع قضيب</text>
        </g>
    </svg>
    <div class="diagram-caption">${title}</div>
</div>`;
    },

    /**
     * 10. دراسة حركة جسم صلب على مستوي مائل
     */
    generateInclinedPlaneSetup: function(options = {}) {
        const { title = "الشكل 01: دراسة حركة جسم صلب (S) على مستوي مائل وتطبيق القانون الثاني لنيوتن" } = options;
        return `
<div class="physics-diagram-wrap">
    <svg width="480" height="250" viewBox="0 0 480 250" xmlns="http://www.w3.org/2000/svg" direction="ltr" style="direction: ltr; font-family: 'Cairo', Arial, sans-serif; background: #ffffff; border-radius: 8px;">
        <defs>
            <marker id="arrow-ip-red" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#dc2626"/>
            </marker>
            <marker id="arrow-ip-blue" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#2563eb"/>
            </marker>
            <marker id="arrow-ip-green" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#059669"/>
            </marker>
            <marker id="arrow-ip-black" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#0f172a"/>
            </marker>
        </defs>
        <rect width="480" height="250" fill="#f8fafc" rx="8" stroke="#cbd5e1" stroke-width="1.5"/>

        <!-- Plan Incliné -->
        <polygon points="50,210 400,210 400,60" fill="#e2e8f0" stroke="#475569" stroke-width="2.5"/>
        <path d="M 100 210 A 50 50 0 0 0 94 188" fill="none" stroke="#dc2626" stroke-width="2"/>
        <rect x="105" y="185" width="22" height="18" rx="3" fill="#fee2e2"/>
        <text x="116" y="198" font-size="13" font-weight="bold" fill="#dc2626" text-anchor="middle">α</text>

        <!-- Axe de mouvement Ox'x -->
        <line x1="120" y1="180" x2="420" y2="50" stroke="#0f172a" stroke-width="1.5" stroke-dasharray="4,4" marker-end="url(#arrow-ip-black)"/>
        <rect x="425" y="38" width="20" height="18" rx="3" fill="#f1f5f9"/>
        <text x="435" y="51" font-size="12" font-weight="bold" fill="#0f172a" text-anchor="middle">x</text>

        <!-- Corps solide (S) -->
        <g transform="translate(240, 128) rotate(-23.6)">
            <rect x="-24" y="-32" width="48" height="32" fill="#3b82f6" stroke="#1e3a8a" stroke-width="2" rx="3"/>
            <text x="0" y="-12" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">S (m)</text>
            <circle cx="0" cy="-16" r="3" fill="#ef4444"/>
            <text x="-6" y="-22" font-size="10" font-weight="bold" fill="#ffffff">G</text>
        </g>

        <!-- Forces appliquées en G (240, 114) -->
        <!-- 1. Poids P -->
        <line x1="240" y1="114" x2="240" y2="185" stroke="#dc2626" stroke-width="2.5" marker-end="url(#arrow-ip-red)"/>
        <rect x="250" y="165" width="75" height="20" rx="4" fill="#fee2e2" stroke="#dc2626"/>
        <text x="287" y="179" font-size="11.5" font-weight="bold" fill="#dc2626" text-anchor="middle">P⃗ (الثقل)</text>

        <!-- 2. Réaction R -->
        <line x1="240" y1="114" x2="214" y2="50" stroke="#2563eb" stroke-width="2.5" marker-end="url(#arrow-ip-blue)"/>
        <rect x="140" y="35" width="85" height="20" rx="4" fill="#eff6ff" stroke="#2563eb"/>
        <text x="182" y="49" font-size="11.5" font-weight="bold" fill="#1e40af" text-anchor="middle">R⃗ (رد الفعل)</text>

        <!-- 3. Force de frottement f -->
        <line x1="240" y1="114" x2="285" y2="94" stroke="#059669" stroke-width="2.2" marker-end="url(#arrow-ip-green)"/>
        <rect x="295" y="80" width="80" height="20" rx="4" fill="#ecfdf5" stroke="#059669"/>
        <text x="335" y="94" font-size="11.5" font-weight="bold" fill="#065f46" text-anchor="middle">f⃗ (الاحتكاك)</text>
    </svg>
    <div class="diagram-caption">${title}</div>
</div>`;
    },

    /**
     * 11. حركة قمر اصطناعي حول الأرض
     */
    generateSatelliteOrbitSetup: function(options = {}) {
        const { title = "الشكل 01: حركة قمر اصطناعي (S) في مدار دائري حول الأرض وقوة الجذب العام" } = options;
        return `
<div class="physics-diagram-wrap">
    <svg width="480" height="260" viewBox="0 0 480 260" xmlns="http://www.w3.org/2000/svg" direction="ltr" style="direction: ltr; font-family: 'Cairo', Arial, sans-serif; background: #ffffff; border-radius: 8px;">
        <defs>
            <marker id="arrow-sat-red" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#dc2626"/>
            </marker>
            <marker id="arrow-sat-green" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#059669"/>
            </marker>
        </defs>
        <rect width="480" height="260" fill="#0f172a" rx="8"/>

        <!-- Orbite circulaire -->
        <circle cx="230" cy="130" r="95" fill="none" stroke="#60a5fa" stroke-width="1.8" stroke-dasharray="6,4"/>

        <!-- Planète Terre -->
        <circle cx="230" cy="130" r="42" fill="#1d4ed8" stroke="#93c5fd" stroke-width="2.5"/>
        <text x="230" y="135" font-size="13" font-weight="bold" fill="#ffffff" text-anchor="middle">الأرض (T)</text>
        <text x="230" y="150" font-size="10" fill="#93c5fd" text-anchor="middle">M_T , R_T</text>

        <!-- Rayon R_T -->
        <line x1="230" y1="130" x2="270" y2="130" stroke="#ffffff" stroke-width="1.5"/>
        <text x="250" y="123" font-size="10" font-weight="bold" fill="#ffffff" text-anchor="middle">R_T</text>

        <!-- Altitude h -->
        <line x1="272" y1="130" x2="325" y2="130" stroke="#facc15" stroke-width="1.5"/>
        <text x="298" y="123" font-size="10" font-weight="bold" fill="#facc15" text-anchor="middle">h</text>

        <!-- Satellite (S) -->
        <circle cx="325" cy="130" r="6" fill="#f59e0b" stroke="#ffffff" stroke-width="1.5"/>
        <rect x="323" y="112" width="4" height="12" fill="#38bdf8"/>
        <rect x="323" y="136" width="4" height="12" fill="#38bdf8"/>
        <rect x="340" y="118" width="60" height="20" rx="3" fill="#1e293b" stroke="#f59e0b"/>
        <text x="370" y="132" font-size="11" font-weight="bold" fill="#f59e0b" text-anchor="middle">القمر (S)</text>

        <!-- Force d'attraction -->
        <line x1="325" y1="130" x2="265" y2="130" stroke="#dc2626" stroke-width="2.5" marker-end="url(#arrow-sat-red)"/>
        <rect x="260" y="145" width="55" height="18" rx="3" fill="#450a0a" stroke="#dc2626"/>
        <text x="287" y="158" font-size="10.5" font-weight="bold" fill="#fca5a5" text-anchor="middle">F⃗_(T/S)</text>

        <!-- Vecteur Vitesse v -->
        <line x1="325" y1="130" x2="325" y2="65" stroke="#059669" stroke-width="2.5" marker-end="url(#arrow-sat-green)"/>
        <rect x="335" y="70" width="105" height="20" rx="3" fill="#064e3b" stroke="#10b981"/>
        <text x="387" y="84" font-size="10.5" font-weight="bold" fill="#86efac" text-anchor="middle">v⃗ (السرعة المدارية)</text>
    </svg>
    <div class="diagram-caption">${title}</div>
</div>`;
    },

    /**
     * 12. مخطط الانشطار النووي والتفاعل المتسلسل
     */
    generateNuclearFissionDiagram: function(options = {}) {
        const { title = "الشكل 01: التفاعل النووي المفتعل (الانشطار النووي لليورانيوم 235 ونواص النوترونات)" } = options;
        return `
<div class="physics-diagram-wrap">
    <svg width="480" height="230" viewBox="0 0 480 230" xmlns="http://www.w3.org/2000/svg" direction="ltr" style="direction: ltr; font-family: 'Cairo', Arial, sans-serif; background: #ffffff; border-radius: 8px;">
        <defs>
            <marker id="arrow-nuc-blue" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="#2563eb"/>
            </marker>
        </defs>
        <rect width="480" height="230" fill="#090d16" rx="8"/>

        <!-- Neutron incident -->
        <circle cx="50" cy="115" r="7" fill="#38bdf8" stroke="#ffffff" stroke-width="1.5"/>
        <rect x="15" y="75" width="70" height="20" rx="3" fill="#082f49" stroke="#0284c7"/>
        <text x="50" y="89" font-size="10.5" font-weight="bold" fill="#38bdf8" text-anchor="middle">¹₀n (حراري)</text>
        <line x1="60" y1="115" x2="120" y2="115" stroke="#38bdf8" stroke-width="2" marker-end="url(#arrow-nuc-blue)"/>

        <!-- Noyau Cible U-235 -->
        <circle cx="155" cy="115" r="30" fill="#eab308" stroke="#fef08a" stroke-width="2.5"/>
        <text x="155" y="113" font-size="13" font-weight="bold" fill="#000000" text-anchor="middle">²³⁵₉₂U</text>
        <text x="155" y="130" font-size="10" font-weight="bold" fill="#713f12" text-anchor="middle">نواة ثقيلة</text>

        <!-- Flèches d'éclatement -->
        <line x1="185" y1="105" x2="260" y2="58" stroke="#f97316" stroke-width="2" stroke-dasharray="3,2"/>
        <line x1="185" y1="125" x2="260" y2="172" stroke="#f97316" stroke-width="2" stroke-dasharray="3,2"/>

        <!-- Noyaux Fils -->
        <circle cx="295" cy="52" r="22" fill="#06b6d4" stroke="#cffafe" stroke-width="2"/>
        <text x="295" y="57" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">¹⁴⁰₅₄Xe</text>

        <circle cx="295" cy="178" r="18" fill="#a855f7" stroke="#f3e8ff" stroke-width="2"/>
        <text x="295" y="183" font-size="12" font-weight="bold" fill="#ffffff" text-anchor="middle">⁹⁴₃₈Sr</text>

        <!-- Neutrons libérés -->
        <circle cx="405" cy="90" r="6" fill="#38bdf8"/>
        <text x="430" y="94" font-size="11" font-weight="bold" fill="#38bdf8" text-anchor="middle">¹₀n</text>
        <circle cx="405" cy="115" r="6" fill="#38bdf8"/>
        <text x="430" y="119" font-size="11" font-weight="bold" fill="#38bdf8" text-anchor="middle">¹₀n</text>
        <circle cx="405" cy="140" r="6" fill="#38bdf8"/>
        <text x="430" y="144" font-size="11" font-weight="bold" fill="#38bdf8" text-anchor="middle">¹₀n</text>

        <!-- Energie libérée -->
        <rect x="345" y="12" width="115" height="26" fill="#dc2626" rx="4"/>
        <text x="402" y="29" font-size="11" font-weight="bold" fill="#ffffff" text-anchor="middle">+ طاقة محررة E_lib</text>
    </svg>
    <div class="diagram-caption">${title}</div>
</div>`;
    },

    /**
     * Helper pour obtenir n'importe quel SVG par type
     */
    getSvgForDiagramType: function(type, options = {}) {
        // ✅ SÉCURITÉ: Sanitisation du titre avant injection dans le SVG
        const safeOptions = Object.assign({}, options);
        if (safeOptions.title) {
            safeOptions.title = sanitizeSvgText(safeOptions.title);
        }
        switch (type) {
            case 'rc_circuit': return this.generateRcCircuit(safeOptions);
            case 'rc_discharge': return this.generateRcDischargeCircuit(safeOptions);
            case 'rc_charge_curve': return this.generateRcChargingCurve(safeOptions);
            case 'rl_circuit': return this.generateRlCircuit(safeOptions);
            case 'titration_setup': return this.generateTitrationSetup(safeOptions);
            case 'titration_curve': return this.generateTitrationPhCurve(safeOptions);
            case 'conductivity_setup': return this.generateConductivitySetup(safeOptions);
            case 'projectile_trajectory': return this.generateProjectileCurve(safeOptions);
            case 'inclined_plane': return this.generateInclinedPlaneSetup(safeOptions);
            case 'satellite_orbit': return this.generateSatelliteOrbitSetup(safeOptions);
            case 'nuclear_fission': return this.generateNuclearFissionDiagram(safeOptions);
            case 'nuclear_decay_curve': return this.generateNuclearDecayCurve(safeOptions);
            case 'kinetics_curve': return this.generateReactionKineticsCurve(safeOptions);
            default: return this.generateRcCircuit(safeOptions);
        }
    },

    /**
     * 13. الكشف الذكي عن نوع الموضوع وحقن مخطط SVG نظيف ومناسب تلقائياً
     */
    detectAndInjectSvg: function(subjectHtml, draftText = '', level = '3AS') {
        if (!subjectHtml) return subjectHtml;

        if (subjectHtml.includes('<svg') && subjectHtml.includes('</svg>')) {
            if (!subjectHtml.includes('physics-diagram-wrap')) {
                return subjectHtml.replace(/<svg[\s\S]*?<\/svg>/gi, (match) => {
                    return `<div class="physics-diagram-wrap">${match}</div>`;
                });
            }
            return subjectHtml;
        }

        const combinedText = `${draftText} ${subjectHtml}`.toLowerCase();
        let generatedSvg = '';

        if (combinedText.includes('rc') || combinedText.includes('مكثف') || combinedText.includes('شحن') || combinedText.includes('تفريغ') || combinedText.includes('ثنائي القطب rc')) {
            if (combinedText.includes('بيان') || combinedText.includes('منحنى') || combinedText.includes('tau') || combinedText.includes('ثابت الزمن') || combinedText.includes('uc(t)')) {
                generatedSvg = this.generateRcChargingCurve();
            } else {
                generatedSvg = this.generateRcCircuit();
            }
        } else if (combinedText.includes('rl') || combinedText.includes('وشيع') || combinedText.includes('ذاتية') || combinedText.includes('إقامة التيار')) {
            generatedSvg = this.generateRlCircuit();
        } else if (combinedText.includes('قمر') || combinedText.includes('كبلر') || combinedText.includes('مدار') || combinedText.includes('جذب عام')) {
            generatedSvg = this.generateSatelliteOrbitSetup();
        } else if (combinedText.includes('مستوي مائل') || combinedText.includes('احتكاك') || combinedText.includes('نيوتن')) {
            generatedSvg = this.generateInclinedPlaneSetup();
        } else if (combinedText.includes('قذيف') || combinedText.includes('المدى') || combinedText.includes('الذروة') || combinedText.includes('زاوية القذف') || combinedText.includes('v0')) {
            generatedSvg = this.generateProjectileCurve();
        } else if (combinedText.includes('ناقلي') || combinedText.includes('مواصلة') || combinedText.includes('خلية قياس')) {
            generatedSvg = this.generateConductivitySetup();
        } else if (combinedText.includes('معاير') || combinedText.includes('ph') || combinedText.includes('حمض') || combinedText.includes('أساس') || combinedText.includes('سحاح') || combinedText.includes('بيشر')) {
            if (combinedText.includes('بيان') || combinedText.includes('منحنى') || combinedText.includes('مماسات')) {
                generatedSvg = this.generateTitrationPhCurve();
            } else {
                generatedSvg = this.generateTitrationSetup();
            }
        } else if (combinedText.includes('انشطار') || combinedText.includes('يورانيوم') || combinedText.includes('طاقة محررة')) {
            generatedSvg = this.generateNuclearFissionDiagram();
        } else if (combinedText.includes('نوو') || combinedText.includes('إشعاع') || combinedText.includes('كربون') || combinedText.includes('نصف العمر') || combinedText.includes('تفكك') || combinedText.includes('نشاط')) {
            generatedSvg = this.generateNuclearDecayCurve();
        } else if (combinedText.includes('متابع') || combinedText.includes('سرعة') || combinedText.includes('تقدم') || combinedText.includes('حركي')) {
            generatedSvg = this.generateReactionKineticsCurve();
        } else {
            generatedSvg = this.generateRcChargingCurve();
        }

        if (!generatedSvg) return subjectHtml;

        if (subjectHtml.includes('<div class="question-tree">')) {
            return subjectHtml.replace('<div class="question-tree">', `${generatedSvg}\n<div class="question-tree">`);
        } else if (subjectHtml.includes('</div>')) {
            return subjectHtml.replace(/<\/div>\s*$/, `${generatedSvg}</div>`);
        } else {
            return `${subjectHtml}\n${generatedSvg}`;
        }
    }
};

module.exports = PhysicsSvgService;
