/**
 * services/schematicsService.js — Bibliothèque vectorielle de schémas didactiques de Physique-Chimie
 * Adaptée au programme officiel algérien (1AS, 2AS, 3AS)
 */

const schematicsList = [
    {
        id: 'rc_charge_discharge',
        title: 'دارة شحن وتفريغ مكثفة (Circuit RC) مع راسم الاهتزاز المهبطي',
        domain: 'elec',
        domainLabel: 'الظواهر الكهربائية',
        badgeClass: 'badge-elec',
        icon: 'fa-bolt',
        level: '3AS + 2AS',
        filename: 'circuit_RC_charge_decharge.svg',
        description: 'دارة تحتوي على مولد مثالي للتوتر E، بادلة K بوضعين (1 و 2)، ناقل أومي R ومكثفة C، مع توضيح ربط المدخلين Y1 و Y2 والأرضي لراسم الاهتزاز.',
        svgContent: `<svg viewBox="0 0 520 280" xmlns="http://www.w3.org/2000/svg" style="font-family: Arial, sans-serif;">
            <!-- Background rect -->
            <rect width="520" height="280" fill="#ffffff" rx="10"/>
            
            <!-- Wires -->
            <path d="M 60 140 L 60 60 L 150 60" fill="none" stroke="#1e293b" stroke-width="2.5"/>
            <path d="M 60 140 L 60 220 L 460 220 L 460 140" fill="none" stroke="#1e293b" stroke-width="2.5"/>
            
            <!-- Switch K (Position 1 / 2) -->
            <circle cx="150" cy="60" r="4" fill="#1e293b"/>
            <text x="145" y="45" font-size="14" font-weight="bold" fill="#2563eb">(1)</text>
            <circle cx="150" cy="140" r="4" fill="#1e293b"/>
            <text x="145" y="160" font-size="14" font-weight="bold" fill="#d97706">(2)</text>
            <!-- Switch arm connected to (1) -->
            <line x1="200" y1="60" x2="155" y2="60" stroke="#dc2626" stroke-width="3"/>
            <circle cx="200" cy="60" r="4" fill="#dc2626"/>
            <text x="175" y="45" font-size="14" font-weight="bold" fill="#dc2626">K</text>
            
            <!-- Branch 2 wire -->
            <path d="M 150 140 L 100 140 L 100 220" fill="none" stroke="#1e293b" stroke-width="2.5"/>

            <!-- Generator E -->
            <circle cx="60" cy="140" r="18" fill="#ffffff" stroke="#1e293b" stroke-width="2.5"/>
            <line x1="60" y1="128" x2="60" y2="152" stroke="#1e293b" stroke-width="2"/>
            <line x1="52" y1="135" x2="68" y2="135" stroke="#1e293b" stroke-width="2"/>
            <text x="25" y="145" font-size="16" font-weight="bold" fill="#2563eb">E</text>

            <!-- Resistor R -->
            <line x1="200" y1="60" x2="250" y2="60" stroke="#1e293b" stroke-width="2.5"/>
            <rect x="250" y="48" width="60" height="24" fill="#f8fafc" stroke="#1e293b" stroke-width="2.5"/>
            <text x="274" y="65" font-size="15" font-weight="bold" fill="#1e293b">R</text>
            <line x1="310" y1="60" x2="370" y2="60" stroke="#1e293b" stroke-width="2.5"/>

            <!-- Voltage arrow u_R -->
            <line x1="305" y1="35" x2="255" y2="35" stroke="#2563eb" stroke-width="1.8"/>
            <polygon points="255,35 262,31 262,39" fill="#2563eb"/>
            <text x="272" y="28" font-size="13" font-weight="bold" fill="#2563eb">u_R(t)</text>

            <!-- Current arrow i(t) -->
            <polygon points="230,55 240,60 230,65" fill="#dc2626"/>
            <text x="225" y="48" font-size="13" font-weight="bold" fill="#dc2626">i(t)</text>

            <!-- Capacitor C -->
            <line x1="370" y1="60" x2="400" y2="60" stroke="#1e293b" stroke-width="2.5"/>
            <line x1="400" y1="60" x2="400" y2="115" stroke="#1e293b" stroke-width="2.5"/>
            <!-- Plates -->
            <line x1="385" y1="115" x2="415" y2="115" stroke="#1e293b" stroke-width="3.5"/>
            <line x1="385" y1="125" x2="415" y2="125" stroke="#1e293b" stroke-width="3.5"/>
            <line x1="400" y1="125" x2="400" y2="220" stroke="#1e293b" stroke-width="2.5"/>
            <text x="425" y="125" font-size="16" font-weight="bold" fill="#1e293b">C</text>

            <!-- Voltage arrow u_C -->
            <line x1="435" y1="170" x2="435" y2="90" stroke="#10b981" stroke-width="1.8"/>
            <polygon points="435,90 431,97 439,97" fill="#10b981"/>
            <text x="445" y="135" font-size="13" font-weight="bold" fill="#10b981">u_C(t)</text>

            <!-- Oscilloscope Connections (Y1, Y2, Ground) -->
            <!-- Ground M -->
            <circle cx="400" cy="60" r="3" fill="#1e293b"/>
            <line x1="400" y1="60" x2="400" y2="35" stroke="#475569" stroke-width="1.5" stroke-dasharray="3,3"/>
            <!-- Ground symbol -->
            <line x1="390" y1="35" x2="410" y2="35" stroke="#475569" stroke-width="2"/>
            <line x1="393" y1="30" x2="407" y2="30" stroke="#475569" stroke-width="1.5"/>
            <line x1="396" y1="25" x2="404" y2="25" stroke="#475569" stroke-width="1"/>
            <text x="415" y="35" font-size="12" font-weight="bold" fill="#475569">M (الأرضي)</text>

            <!-- Channel Y1 (before R) -->
            <circle cx="215" cy="60" r="3" fill="#2563eb"/>
            <line x1="215" y1="60" x2="215" y2="95" stroke="#2563eb" stroke-width="1.5" stroke-dasharray="3,3"/>
            <rect x="200" y="95" width="30" height="20" rx="4" fill="#2563eb"/>
            <text x="207" y="110" font-size="12" font-weight="bold" fill="#ffffff">Y1</text>

            <!-- Channel Y2 (after C) -->
            <circle cx="400" cy="220" r="3" fill="#10b981"/>
            <line x1="400" y1="220" x2="400" y2="255" stroke="#10b981" stroke-width="1.5" stroke-dasharray="3,3"/>
            <rect x="385" y="245" width="30" height="20" rx="4" fill="#10b981"/>
            <text x="392" y="260" font-size="12" font-weight="bold" fill="#ffffff">Y2</text>
        </svg>`
    },
    {
        id: 'rl_circuit',
        title: 'دارة إقامة وانقطاع التيار في وشيعة (Circuit RL)',
        domain: 'elec',
        domainLabel: 'الظواهر الكهربائية',
        badgeClass: 'badge-elec',
        icon: 'fa-bolt',
        level: '3AS',
        filename: 'circuit_RL_etablissement_courant.svg',
        description: 'دارة تحتوي على مولد توتر مستمر E، قاطعة K، ناقل أومي R، ووشيعة ذاتية L ومقاومة داخلية r، مع صمام ثنائي لحماية الدارة.',
        svgContent: `<svg viewBox="0 0 520 280" xmlns="http://www.w3.org/2000/svg" style="font-family: Arial, sans-serif;">
            <rect width="520" height="280" fill="#ffffff" rx="10"/>
            
            <!-- Main Loop -->
            <path d="M 70 140 L 70 60 L 170 60" fill="none" stroke="#1e293b" stroke-width="2.5"/>
            <line x1="170" y1="60" x2="210" y2="45" stroke="#dc2626" stroke-width="3"/>
            <circle cx="170" cy="60" r="4" fill="#1e293b"/>
            <circle cx="210" cy="60" r="4" fill="#1e293b"/>
            <text x="185" y="38" font-size="15" font-weight="bold" fill="#dc2626">K</text>
            <line x1="210" y1="60" x2="260" y2="60" stroke="#1e293b" stroke-width="2.5"/>

            <!-- Generator E -->
            <circle cx="70" cy="140" r="18" fill="#ffffff" stroke="#1e293b" stroke-width="2.5"/>
            <line x1="70" y1="128" x2="70" y2="152" stroke="#1e293b" stroke-width="2"/>
            <line x1="62" y1="135" x2="78" y2="135" stroke="#1e293b" stroke-width="2"/>
            <text x="35" y="145" font-size="16" font-weight="bold" fill="#2563eb">E</text>

            <!-- Inductor (L, r) -->
            <line x1="260" y1="60" x2="275" y2="60" stroke="#1e293b" stroke-width="2.5"/>
            <!-- Coil arcs -->
            <path d="M 275 60 Q 285 40 295 60 Q 305 40 315 60 Q 325 40 335 60 Q 345 40 355 60" fill="none" stroke="#7c3aed" stroke-width="3"/>
            <line x1="355" y1="60" x2="450" y2="60" stroke="#1e293b" stroke-width="2.5"/>
            <text x="300" y="35" font-size="15" font-weight="bold" fill="#7c3aed">(L, r)</text>

            <!-- Right wire down -->
            <line x1="450" y1="60" x2="450" y2="220" stroke="#1e293b" stroke-width="2.5"/>

            <!-- Resistor R on bottom wire -->
            <line x1="450" y1="220" x2="350" y2="220" stroke="#1e293b" stroke-width="2.5"/>
            <rect x="270" y="208" width="80" height="24" fill="#f8fafc" stroke="#1e293b" stroke-width="2.5"/>
            <text x="298" y="225" font-size="15" font-weight="bold" fill="#1e293b">R_0</text>
            <line x1="270" y1="220" x2="70" y2="220" stroke="#1e293b" stroke-width="2.5"/>
            <line x1="70" y1="220" x2="70" y2="140" stroke="#1e293b" stroke-width="2.5"/>

            <!-- Diode Branch (Protection) -->
            <line x1="240" y1="60" x2="240" y2="140" stroke="#1e293b" stroke-width="2"/>
            <line x1="240" y1="140" x2="400" y2="140" stroke="#1e293b" stroke-width="2"/>
            <line x1="400" y1="140" x2="400" y2="60" stroke="#1e293b" stroke-width="2"/>
            <!-- Diode Symbol -->
            <polygon points="310,132 310,148 330,140" fill="#f59e0b" stroke="#1e293b" stroke-width="1.5"/>
            <line x1="330" y1="130" x2="330" y2="150" stroke="#1e293b" stroke-width="2.5"/>
            <text x="312" y="165" font-size="13" font-weight="bold" fill="#b45309">صمام ثنائي D</text>
        </svg>`
    },
    {
        id: 'dosage_ph_conducti',
        title: 'التركيب التجريبي للمعايرة اللونية والـ pH-مترية (Titrage)',
        domain: 'chimie',
        domainLabel: 'الكيمياء الحركية والمعايرة',
        badgeClass: 'badge-chimie',
        icon: 'fa-flask',
        level: '3AS + 2AS + 1AS',
        filename: 'montage_titrage_ph_metrique.svg',
        description: 'التركيب المكتمل للمعايرة: سحاحة مدرجة تحتوي المحلول المعايِر، بيشر به المحلول المعايَر، مخلاط مغناطيسي مع مسبار مقياس الـ pH.',
        svgContent: `<svg viewBox="0 0 500 320" xmlns="http://www.w3.org/2000/svg" style="font-family: Arial, sans-serif;">
            <rect width="500" height="320" fill="#ffffff" rx="10"/>

            <!-- Retort Stand -->
            <rect x="80" y="280" width="160" height="12" fill="#475569" rx="3"/>
            <rect x="100" y="30" width="8" height="250" fill="#64748b"/>
            <!-- Clamps -->
            <line x1="108" y1="70" x2="190" y2="70" stroke="#475569" stroke-width="4"/>
            <line x1="108" y1="150" x2="190" y2="150" stroke="#475569" stroke-width="4"/>

            <!-- Burette -->
            <rect x="190" y="25" width="20" height="150" fill="#f0fdf4" stroke="#0f172a" stroke-width="2"/>
            <!-- Burette liquid -->
            <rect x="192" y="55" width="16" height="120" fill="#bbf7d0" opacity="0.6"/>
            <!-- Graduations -->
            <line x1="205" y1="40" x2="210" y2="40" stroke="#0f172a" stroke-width="1"/>
            <line x1="202" y1="50" x2="210" y2="50" stroke="#0f172a" stroke-width="1.5"/>
            <line x1="205" y1="60" x2="210" y2="60" stroke="#0f172a" stroke-width="1"/>
            <line x1="202" y1="70" x2="210" y2="70" stroke="#0f172a" stroke-width="1.5"/>
            <line x1="205" y1="80" x2="210" y2="80" stroke="#0f172a" stroke-width="1"/>
            <line x1="202" y1="90" x2="210" y2="90" stroke="#0f172a" stroke-width="1.5"/>
            <!-- Tap -->
            <polygon points="190,175 210,175 203,190 197,190" fill="#0f172a"/>
            <circle cx="215" cy="180" r="4" fill="#dc2626"/>
            <!-- Tip -->
            <line x1="200" y1="190" x2="200" y2="202" stroke="#0f172a" stroke-width="2"/>

            <!-- Beaker -->
            <path d="M 160 205 L 160 260 Q 160 265 165 265 L 235 265 Q 240 265 240 260 L 240 205" fill="#eff6ff" stroke="#0f172a" stroke-width="2" opacity="0.85"/>
            <!-- Liquid inside beaker -->
            <path d="M 162 225 L 162 260 Q 162 263 166 263 L 234 263 Q 238 263 238 260 L 238 225 Z" fill="#93c5fd" opacity="0.7"/>
            <!-- Magnetic Stirrer Pellet -->
            <rect x="190" y="254" width="20" height="6" rx="3" fill="#ffffff" stroke="#0f172a" stroke-width="1"/>

            <!-- Magnetic Stirrer Device -->
            <rect x="145" y="265" width="110" height="25" rx="4" fill="#334155" stroke="#0f172a" stroke-width="1.5"/>
            <circle cx="170" cy="277" r="4" fill="#10b981"/>
            <circle cx="230" cy="277" r="5" fill="#f59e0b"/>

            <!-- pH-Meter Probe -->
            <rect x="220" y="160" width="8" height="75" fill="#64748b" stroke="#0f172a" stroke-width="1.5"/>
            <circle cx="224" cy="238" r="5" fill="#38bdf8" stroke="#0f172a" stroke-width="1.5"/>
            <!-- Wire to pH meter -->
            <path d="M 224 160 Q 250 140 290 190 L 320 190" fill="none" stroke="#0f172a" stroke-width="2"/>

            <!-- pH Meter Device -->
            <rect x="320" y="165" width="80" height="55" rx="6" fill="#1e293b" stroke="#0f172a" stroke-width="2"/>
            <rect x="330" y="175" width="60" height="25" fill="#0f172a" rx="3"/>
            <text x="342" y="193" font-size="16" font-family="monospace" font-weight="bold" fill="#4ade80">7.00</text>
            <text x="332" y="212" font-size="11" font-weight="bold" fill="#94a3b8">pH-mètre</text>

            <!-- Annotations / Labels -->
            <text x="240" y="65" font-size="13" font-weight="bold" fill="#16a34a">← سحاحة مدرجة (المحلول المعايِر)</text>
            <text x="255" y="235" font-size="13" font-weight="bold" fill="#1e40af">← بيشر (المحلول المعايَر)</text>
            <text x="265" y="280" font-size="13" font-weight="bold" fill="#334155">← مخلاط مغناطيسي</text>
        </svg>`
    },
    {
        id: 'satellite_orbit',
        title: 'حركة كوكب أو قمر اصطناعي حول الأرض (Mouvement des Satellites)',
        domain: 'meca',
        domainLabel: 'الميكانيك وقوانين نيوتن',
        badgeClass: 'badge-meca',
        icon: 'fa-satellite',
        level: '3AS',
        filename: 'mouvement_satellite_circulaire.svg',
        description: 'التمثيل الشعاعي لقمر اصطناعي في مسار دائري منتظم حول الأرض: نصف القطر R_T، الارتفاع h، القوة الجاذبة المركزية F_T/S وشعاع الوحدة u.',
        svgContent: `<svg viewBox="0 0 500 300" xmlns="http://www.w3.org/2000/svg" style="font-family: Arial, sans-serif;">
            <rect width="500" height="300" fill="#ffffff" rx="10"/>

            <!-- Earth -->
            <circle cx="160" cy="150" r="55" fill="url(#earthGrad)" stroke="#1e40af" stroke-width="2.5"/>
            <defs>
                <radialGradient id="earthGrad" cx="40%" cy="40%">
                    <stop offset="0%" stop-color="#60a5fa"/>
                    <stop offset="70%" stop-color="#1d4ed8"/>
                    <stop offset="100%" stop-color="#1e1b4b"/>
                </radialGradient>
            </defs>
            <circle cx="160" cy="150" r="3" fill="#ffffff"/>
            <text x="145" y="145" font-size="14" font-weight="bold" fill="#ffffff">الأرض T</text>
            <text x="148" y="162" font-size="12" font-weight="bold" fill="#93c5fd">(M_T)</text>

            <!-- Orbit circle (dashed) -->
            <circle cx="160" cy="150" r="160" fill="none" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="6,6"/>

            <!-- Radius & Altitude annotations -->
            <line x1="160" y1="150" x2="215" y2="150" stroke="#3b82f6" stroke-width="2"/>
            <text x="175" y="142" font-size="13" font-weight="bold" fill="#1e40af">R_T</text>

            <line x1="215" y1="150" x2="320" y2="150" stroke="#d97706" stroke-width="2"/>
            <text x="260" y="142" font-size="13" font-weight="bold" fill="#d97706">h</text>

            <!-- Satellite Position (at right: x=320, y=150) -->
            <rect x="312" y="142" width="16" height="16" rx="3" fill="#334155" stroke="#0f172a" stroke-width="1.5"/>
            <!-- Solar panels -->
            <rect x="302" y="145" width="10" height="10" fill="#38bdf8" stroke="#0f172a" stroke-width="1"/>
            <rect x="328" y="145" width="10" height="10" fill="#38bdf8" stroke="#0f172a" stroke-width="1"/>
            <text x="310" y="132" font-size="13" font-weight="bold" fill="#0f172a">القمر (S)</text>

            <!-- Force Vector F_T/S (towards Earth center) -->
            <line x1="320" y1="150" x2="235" y2="150" stroke="#dc2626" stroke-width="3"/>
            <polygon points="235,150 245,145 245,155" fill="#dc2626"/>
            <text x="240" y="172" font-size="14" font-weight="bold" fill="#dc2626">F⃗_T/S</text>

            <!-- Unit Vector u⃗ (towards satellite) -->
            <line x1="320" y1="150" x2="360" y2="150" stroke="#2563eb" stroke-width="2.5"/>
            <polygon points="360,150 352,146 352,154" fill="#2563eb"/>
            <text x="345" y="170" font-size="14" font-weight="bold" fill="#2563eb">u⃗</text>

            <!-- Velocity Vector v⃗ (tangential, upwards) -->
            <line x1="320" y1="150" x2="320" y2="70" stroke="#10b981" stroke-width="3"/>
            <polygon points="320,70 315,80 325,80" fill="#10b981"/>
            <text x="328" y="85" font-size="14" font-weight="bold" fill="#10b981">v⃗</text>

            <!-- Formula Box -->
            <rect x="20" y="225" width="220" height="55" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
            <text x="30" y="246" font-size="13" font-weight="bold" fill="#1e293b" direction="ltr" unicode-bidi="embed">r = R_T + h</text>
            <text x="30" y="268" font-size="12" font-weight="bold" fill="#dc2626" direction="ltr" unicode-bidi="embed">F = G · (M_T · m) / (R_T + h)²</text>
        </svg>`
    },
    {
        id: 'inclined_plane',
        title: 'حركة جسم صلب على مستوٍ مائل (Plan Incliné)',
        domain: 'meca',
        domainLabel: 'الميكانيك وقوانين نيوتن',
        badgeClass: 'badge-meca',
        icon: 'fa-cubes',
        level: '3AS + 2AS + 1AS',
        filename: 'mouvement_plan_incline.svg',
        description: 'التمثيل الشعاعي الكامل للقوى المؤثرة على جسم (S) في حركة على مستوٍ مائل: الثقل P مع مركبته Px و Py، رد الفعل الناظمي Rn، وقوة الاحتكاك f مع المعلم ومساقط القوى (قوانين نيوتن).',
        svgContent: `<svg viewBox="0 0 560 385" xmlns="http://www.w3.org/2000/svg" style="font-family: 'Cairo', Arial, sans-serif;">
            <rect width="560" height="385" fill="#ffffff" rx="12"/>

            <!-- Title -->
            <text x="280" y="24" font-size="15" font-weight="bold" fill="#0f172a" text-anchor="middle">دراسة حركة جسم صلب (S) على مستوٍ مائل باحتكاك</text>

            <!-- Inclined Plane Triangle (Base=440, Height=145, Angle=18.25 deg) -->
            <polygon points="50,220 490,220 50,75" fill="#f1f5f9" stroke="#334155" stroke-width="2.5"/>
            <!-- Ground Base Line & Hatching -->
            <line x1="40" y1="220" x2="500" y2="220" stroke="#1e293b" stroke-width="3"/>
            <!-- Hatching lines under ground -->
            <path d="M 50 220 L 40 230 M 100 220 L 90 230 M 150 220 L 140 230 M 200 220 L 190 230 M 250 220 L 240 230 M 300 220 L 290 230 M 350 220 L 340 230 M 400 220 L 390 230 M 450 220 L 440 230" stroke="#cbd5e1" stroke-width="1.5"/>

            <!-- Angle Alpha at bottom right B(490,220) -->
            <path d="M 430 220 A 60 60 0 0 0 433 199.5" fill="none" stroke="#2563eb" stroke-width="2.2"/>
            <text x="412" y="212" font-size="16" font-weight="bold" fill="#2563eb">α</text>

            <!-- Motion Direction Indicator (above slope) -->
            <g transform="translate(170, 60) rotate(18.25)">
                <line x1="0" y1="0" x2="65" y2="0" stroke="#059669" stroke-width="2" stroke-dasharray="5,3"/>
                <polygon points="65,0 57,-4 57,4" fill="#059669"/>
                <text x="32" y="-8" font-size="12" font-weight="bold" fill="#059669" text-anchor="middle">جهة الحركة (v)</text>
            </g>

            <!-- Transformed Group for Box (S) and Local Vectors -->
            <!-- Midpoint of Hypotenuse (50,75)-(490,220): M = (270, 147.5) -->
            <!-- Incline Angle = 18.25 deg clockwise -->
            <g transform="translate(270, 147.5) rotate(18.25)">
                <!-- Reference Axis Ox (Parallel to incline, down the slope) -->
                <line x1="-135" y1="0" x2="155" y2="0" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4,4"/>
                <polygon points="155,0 147,-4 147,4" fill="#64748b"/>
                <text x="163" y="4" font-size="14" font-weight="bold" fill="#475569">x</text>

                <!-- Reference Axis Oy (Perpendicular to incline, outwards) -->
                <line x1="0" y1="90" x2="0" y2="-105" stroke="#94a3b8" stroke-width="1.5" stroke-dasharray="4,4"/>
                <polygon points="0,-105 -4,-97 4,-97" fill="#64748b"/>
                <text x="6" y="-100" font-size="14" font-weight="bold" fill="#475569">y</text>

                <!-- Box (S) resting perfectly on surface y=0 -->
                <rect x="-32" y="-38" width="64" height="38" rx="4" fill="#60a5fa" fill-opacity="0.35" stroke="#1d4ed8" stroke-width="2.5"/>
                <!-- Center of Mass G dot -->
                <circle cx="0" cy="-19" r="3.5" fill="#1d4ed8"/>
                <text x="-12" y="-23" font-size="13" font-weight="bold" fill="#1e40af">G</text>
                <text x="12" y="-9" font-size="14" font-weight="bold" fill="#1d4ed8">(S)</text>

                <!-- 1. Normal Reaction Rn (from contact surface y=0, along -y axis) -->
                <line x1="0" y1="0" x2="0" y2="-80" stroke="#10b981" stroke-width="3"/>
                <polygon points="0,-80 -5,-68 5,-68" fill="#10b981"/>
                <!-- Rn Label with vector arrow -->
                <g transform="translate(10, -66)">
                    <text font-size="15" font-weight="bold" fill="#10b981">R<tspan font-size="11" dy="3">n</tspan></text>
                    <path d="M 0,-12 L 12,-12 M 9,-15 L 12,-12 L 9,-9" stroke="#10b981" stroke-width="1.5" fill="none"/>
                </g>

                <!-- 2. Friction force f (opposing motion, along -x axis) -->
                <line x1="0" y1="0" x2="-65" y2="0" stroke="#d97706" stroke-width="3"/>
                <polygon points="-65,0 -53,-5 -53,5" fill="#d97706"/>
                <!-- f Label with vector arrow -->
                <g transform="translate(-60, -12)">
                    <text font-size="15" font-weight="bold" fill="#b45309">f</text>
                    <path d="M -2,-12 L 10,-12 M 7,-15 L 10,-12 L 7,-9" stroke="#b45309" stroke-width="1.5" fill="none"/>
                </g>

                <!-- 3. Gravity Vector P & Decomposition (Px & Py) -->
                <!-- P_length = 85. Px = 26.6, Py = 80.7 -->
                <!-- Projection lines -->
                <line x1="0" y1="61.7" x2="26.6" y2="61.7" stroke="#ef4444" stroke-width="1.5" stroke-dasharray="3,3"/>
                <line x1="26.6" y1="-19" x2="26.6" y2="61.7" stroke="#ef4444" stroke-width="1.5" stroke-dasharray="3,3"/>

                <!-- Vector Px (Component parallel to incline) -->
                <line x1="0" y1="-19" x2="26.6" y2="-19" stroke="#f87171" stroke-width="2"/>
                <polygon points="26.6,-19 19.6,-22 19.6,-16" fill="#f87171"/>
                <g transform="translate(8, -25)">
                    <text font-size="12" font-weight="bold" fill="#dc2626">P<tspan font-size="9" dy="2">x</tspan></text>
                    <path d="M 0,-9 L 10,-9 M 7,-11 L 10,-9 L 7,-7" stroke="#dc2626" stroke-width="1.2" fill="none"/>
                </g>

                <!-- Vector Py (Component perpendicular to incline) -->
                <line x1="0" y1="-19" x2="0" y2="61.7" stroke="#f87171" stroke-width="2"/>
                <polygon points="0,61.7 -3,54.7 3,54.7" fill="#f87171"/>
                <g transform="translate(-24, 44)">
                    <text font-size="12" font-weight="bold" fill="#dc2626">P<tspan font-size="9" dy="2">y</tspan></text>
                    <path d="M 0,-9 L 10,-9 M 7,-11 L 10,-9 L 7,-7" stroke="#dc2626" stroke-width="1.2" fill="none"/>
                </g>

                <!-- Main Gravity Vector P (Straight vertical down in world) -->
                <line x1="0" y1="-19" x2="26.6" y2="61.7" stroke="#dc2626" stroke-width="3.2"/>
                <polygon points="26.6,61.7 17.8,54 24.8,49" fill="#dc2626"/>
                <!-- P Label with Arrow -->
                <g transform="translate(34, 58)">
                    <text font-size="16" font-weight="bold" fill="#dc2626">P</text>
                    <path d="M 0,-13 L 12,-13 M 9,-16 L 12,-13 L 9,-10" stroke="#dc2626" stroke-width="1.5" fill="none"/>
                </g>

                <!-- Angle Alpha between Py axis and P vector at G(0,-19) -->
                <path d="M 0 11 A 30 30 0 0 0 9.4 9.1" fill="none" stroke="#2563eb" stroke-width="1.8"/>
                <text x="3" y="25" font-size="12" font-weight="bold" fill="#2563eb">α</text>
            </g>

            <!-- SEPARATED BOTTOM CARDS (Y = 245 to 370) — STRICT LTR MATH FORMULAS -->
            <!-- 1. Newton's Laws & Projections Info Card (Bottom Left) -->
            <g transform="translate(25, 245)">
                <rect width="250" height="125" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
                <text x="125" y="20" font-size="13" font-weight="bold" fill="#1e293b" text-anchor="middle">القانون الثاني لنيوتن</text>
                <line x1="15" y1="26" x2="235" y2="26" stroke="#e2e8f0" stroke-width="1"/>
                
                <text x="125" y="44" font-size="12.5" font-weight="bold" fill="#dc2626" text-anchor="middle" direction="ltr" unicode-bidi="embed">ΣF = P + R_n + f = m·a</text>
                <text x="25" y="66" font-size="11.5" font-weight="bold" fill="#475569" text-anchor="start" direction="ltr" unicode-bidi="embed">(Ox) :  P·sin(α) - f = m·a</text>
                <text x="25" y="88" font-size="11.5" font-weight="bold" fill="#475569" text-anchor="start" direction="ltr" unicode-bidi="embed">(Oy) :  R_n - P·cos(α) = 0</text>
                <text x="25" y="108" font-size="11" font-weight="bold" fill="#059669" text-anchor="start" direction="ltr" unicode-bidi="embed">⇒  R_n = P·cos(α)</text>
            </g>

            <!-- 2. Legend Box (Bottom Right) -->
            <g transform="translate(295, 245)">
                <rect width="240" height="125" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
                <text x="120" y="20" font-size="13" font-weight="bold" fill="#1e293b" text-anchor="middle">دليل القوى والمصطلحات</text>
                <line x1="15" y1="28" x2="225" y2="28" stroke="#f1f5f9" stroke-width="1"/>
                
                <circle cx="25" cy="45" r="4.5" fill="#dc2626"/>
                <text x="38" y="49" font-size="11.5" font-weight="bold" fill="#334155">P : الثقل (الوزن العمودي)</text>

                <circle cx="25" cy="68" r="4.5" fill="#10b981"/>
                <text x="38" y="72" font-size="11.5" font-weight="bold" fill="#334155">R_n : رد الفعل الناظمي</text>

                <circle cx="25" cy="91" r="4.5" fill="#d97706"/>
                <text x="38" y="95" font-size="11.5" font-weight="bold" fill="#334155">f : قوة الاحتكاك</text>

                <circle cx="25" cy="112" r="4.5" fill="#2563eb"/>
                <text x="38" y="115" font-size="11.5" font-weight="bold" fill="#334155">α : زاوية ميلان المستوي</text>
            </g>
        </svg>`
    },
    {
        id: 'segre_diagram',
        title: 'مخطط سيغري (Diagramme de Segrè N-Z)',
        domain: 'nucl',
        domainLabel: 'التحولات النووية',
        badgeClass: 'badge-nucl',
        icon: 'fa-atom',
        level: '3AS',
        filename: 'diagramme_segre_nz.svg',
        description: 'مخطط النوى (N بدلالة Z) الدقيق: وادي الاستقرار (Vallée de stabilité)، مناطق التفكك الإشعاعي (α, β⁻, β⁺)، معادلات صودي، والقيم المرجعية (Z=20, Z=83).',
        svgContent: `<svg viewBox="0 0 580 395" xmlns="http://www.w3.org/2000/svg" style="font-family: 'Cairo', Arial, sans-serif;">
            <rect width="580" height="395" fill="#ffffff" rx="12"/>

            <!-- Title -->
            <text x="290" y="24" font-size="15" font-weight="bold" fill="#0f172a" text-anchor="middle">مخطط سيغري (Segrè N-Z) ومناطق النشاط الإشعاعي (α, β⁻, β⁺)</text>

            <!-- Background Grid & Shaded Decay Zones -->
            <!-- Zone Beta- (Excess Neutrons N > Z - Light Blue) -->
            <path d="M 70 250 L 130 190 Q 220 115 400 45 L 70 45 Z" fill="#eff6ff" stroke="none"/>
            <text x="160" y="90" font-size="13" font-weight="bold" fill="#1d4ed8">منطقة تفكك β⁻ (فائض N)</text>

            <!-- Zone Beta+ (Excess Protons Z > N - Light Pink) -->
            <path d="M 70 250 L 130 190 Q 220 115 400 45 L 430 45 L 500 250 Z" fill="#fdf2f8" stroke="none"/>
            <text x="310" y="180" font-size="13" font-weight="bold" fill="#be185d">منطقة تفكك β⁺ (فائض Z)</text>

            <!-- Zone Alpha (Heavy Nuclei Z > 83 - Light Amber) -->
            <path d="M 370 45 L 500 45 L 500 100 Q 430 70 370 45 Z" fill="#fffbeb" stroke="#f59e0b" stroke-dasharray="3,3" stroke-width="1.5"/>
            <text x="435" y="70" font-size="12" font-weight="bold" fill="#b45309">منطقة تفكك α (Z > 83)</text>

            <!-- Reference Line N = Z (Dashed 45 deg line) -->
            <line x1="70" y1="250" x2="310" y2="30" stroke="#94a3b8" stroke-width="1.8" stroke-dasharray="5,4"/>
            <text x="315" y="38" font-size="12" font-weight="bold" fill="#64748b" direction="ltr" unicode-bidi="embed">N = Z</text>

            <!-- Reference Ticks & Dashed Lines for Z=20 and Z=83 -->
            <!-- Z = 20, N = 20 -->
            <line x1="130" y1="250" x2="130" y2="190" stroke="#cbd5e1" stroke-width="1.2" stroke-dasharray="3,3"/>
            <line x1="70" y1="190" x2="130" y2="190" stroke="#cbd5e1" stroke-width="1.2" stroke-dasharray="3,3"/>
            <text x="130" y="263" font-size="11" font-weight="bold" fill="#64748b" text-anchor="middle" direction="ltr" unicode-bidi="embed">Z = 20</text>
            <text x="62" y="194" font-size="11" font-weight="bold" fill="#64748b" text-anchor="end" direction="ltr" unicode-bidi="embed">N = 20</text>

            <!-- Z = 83, N = 126 -->
            <line x1="400" y1="250" x2="400" y2="45" stroke="#cbd5e1" stroke-width="1.2" stroke-dasharray="3,3"/>
            <line x1="70" y1="45" x2="400" y2="45" stroke="#cbd5e1" stroke-width="1.2" stroke-dasharray="3,3"/>
            <text x="400" y="263" font-size="11" font-weight="bold" fill="#64748b" text-anchor="middle" direction="ltr" unicode-bidi="embed">Z = 83</text>
            <text x="62" y="49" font-size="11" font-weight="bold" fill="#64748b" text-anchor="end" direction="ltr" unicode-bidi="embed">N = 126</text>

            <!-- Valley of Stability Curve (وادي الاستقرار) -->
            <!-- Starts on N=Z (70,250 -> 130,190), then curves up above N=Z to (400,45) -->
            <path d="M 70 250 L 130 190 Q 220 115 400 45" fill="none" stroke="#059669" stroke-width="5.5" stroke-linecap="round"/>

            <!-- Stable Nuclei Dots along Valley -->
            <circle cx="70" cy="250" r="3.5" fill="#047857"/>
            <circle cx="100" cy="220" r="3.5" fill="#047857"/>
            <circle cx="130" cy="190" r="3.5" fill="#047857"/>
            <circle cx="170" cy="155" r="3.5" fill="#047857"/>
            <circle cx="220" cy="122" r="3.5" fill="#047857"/>
            <circle cx="280" cy="94" r="3.5" fill="#047857"/>
            <circle cx="340" cy="67" r="3.5" fill="#047857"/>
            <circle cx="400" cy="45" r="4.5" fill="#dc2626"/> <!-- Pb-208 Limit -->

            <text x="245" y="108" font-size="13" font-weight="bold" fill="#047857" transform="rotate(-26 245 108)">وادي الاستقرار (النوى المستقرة)</text>

            <!-- Axes Lines & Arrows -->
            <!-- Horizontal Axis Z -->
            <line x1="70" y1="250" x2="515" y2="250" stroke="#0f172a" stroke-width="2.5"/>
            <polygon points="515,250 505,245 505,255" fill="#0f172a"/>
            <text x="475" y="272" font-size="13" font-weight="bold" fill="#0f172a">Z (عدد البروتونات)</text>

            <!-- Vertical Axis N -->
            <line x1="70" y1="250" x2="70" y2="25" stroke="#0f172a" stroke-width="2.5"/>
            <polygon points="70,25 65,35 75,35" fill="#0f172a"/>
            <text x="20" y="32" font-size="13" font-weight="bold" fill="#0f172a">N (عدد النيترونات)</text>

            <!-- SEPARATED BOTTOM CARDS (Y = 278 to 380) — STRICT LTR FORMULAS -->
            <!-- 1. Nuclear Equations Box (Bottom Left) -->
            <g transform="translate(20, 278)">
                <rect width="265" height="105" rx="8" fill="#f8fafc" stroke="#cbd5e1" stroke-width="1.5"/>
                <text x="132" y="18" font-size="12.5" font-weight="bold" fill="#1e293b" text-anchor="middle">معادلات التفكك الإشعاعي (قوانين صودي)</text>
                <line x1="12" y1="24" x2="253" y2="24" stroke="#e2e8f0" stroke-width="1"/>

                <g transform="translate(15, 42)">
                    <text x="0" y="0" font-size="11.5" font-weight="bold" fill="#1d4ed8" direction="ltr" unicode-bidi="embed">β⁻ :  n  ➔  p  +  e⁻  +  ν̄_e</text>
                    <text x="238" y="0" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end" direction="ltr" unicode-bidi="embed">(Z+1, N-1)</text>
                </g>

                <g transform="translate(15, 64)">
                    <text x="0" y="0" font-size="11.5" font-weight="bold" fill="#be185d" direction="ltr" unicode-bidi="embed">β⁺ :  p  ➔  n  +  e⁺  +  ν_e</text>
                    <text x="238" y="0" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end" direction="ltr" unicode-bidi="embed">(Z-1, N+1)</text>
                </g>

                <g transform="translate(15, 86)">
                    <text x="0" y="0" font-size="11.5" font-weight="bold" fill="#b45309" direction="ltr" unicode-bidi="embed">α :  ⁿ_z X  ➔  ⁿ⁻⁴_z⁻₂ Y  +  ⁴₂He</text>
                    <text x="238" y="0" font-size="10.5" font-weight="bold" fill="#64748b" text-anchor="end" direction="ltr" unicode-bidi="embed">(Z-2, N-2)</text>
                </g>
            </g>

            <!-- 2. Legend Box (Bottom Right) -->
            <g transform="translate(300, 278)">
                <rect width="260" height="105" rx="8" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.5"/>
                <text x="130" y="18" font-size="12.5" font-weight="bold" fill="#1e293b" text-anchor="middle">دليل مصطلحات مخطط سيغري</text>
                <line x1="12" y1="24" x2="248" y2="24" stroke="#f1f5f9" stroke-width="1"/>

                <line x1="22" y1="40" x2="42" y2="40" stroke="#059669" stroke-width="4"/>
                <text x="48" y="44" font-size="11" font-weight="bold" fill="#334155">وادي الاستقرار (النوى المستقرة)</text>

                <rect x="22" y="54" width="18" height="12" rx="2" fill="#eff6ff" stroke="#3b82f6" stroke-width="1"/>
                <text x="48" y="64" font-size="11" font-weight="bold" fill="#334155">منطقة تفكك β⁻ (فائض نيترونات N > Z)</text>

                <rect x="22" y="74" width="18" height="12" rx="2" fill="#fdf2f8" stroke="#ec4899" stroke-width="1"/>
                <text x="48" y="84" font-size="11" font-weight="bold" fill="#334155">منطقة تفكك β⁺ (فائض بروتونات Z > N)</text>

                <rect x="22" y="92" width="18" height="10" rx="2" fill="#fffbeb" stroke="#f59e0b" stroke-width="1"/>
                <text x="48" y="101" font-size="11" font-weight="bold" fill="#334155">منطقة تفكك α (النوى الثقيلة Z > 83)</text>
            </g>
        </svg>`
    }
];

module.exports = {
    getAllSchematics: () => schematicsList,
    getSchematicById: (id) => schematicsList.find(s => s.id === id)
};

