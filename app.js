// =============================================================================
// SOLAR SYSTEM SIMULATOR
// Simulates planet orbits using Keplerian orbital elements
// Supports dates from the formation of the solar system (~4.6 billion years ago)
// =============================================================================

(function () {
    "use strict";

    // =========================================================================
    // CONSTANTS
    // =========================================================================
    const DEG_TO_RAD = Math.PI / 180;
    const TWO_PI = 2 * Math.PI;
    const AU_SCALE = 100; // pixels per AU at zoom=1
    const J2000 = 2451545.0; // Julian date for J2000.0 epoch (Jan 1, 2000 12:00 TT)
    const SOLAR_SYSTEM_AGE_YEARS = 4.6e9;

    // =========================================================================
    // PLANET DATA - Keplerian Orbital Elements at J2000.0 + rates per century
    // Source: NASA/JPL
    // [a0, e0, I0, L0, wBar0, Omega0] at J2000
    // [aDot, eDot, IDot, LDot, wBarDot, OmegaDot] per century
    // a = semi-major axis (AU), e = eccentricity, I = inclination (deg),
    // L = mean longitude (deg), wBar = longitude of perihelion (deg),
    // Omega = longitude of ascending node (deg)
    // =========================================================================
    const PLANET_ELEMENTS = {
        mercury: {
            name: "Mercurio",
            color: "#b5b5b5",
            radius: 3,
            realRadius: 2439.7,
            mass: "3.30 x 10^23 kg",
            orbitalPeriod: "87.97 dias",
            distanceFromSun: "0.39 UA",
            description: "O menor planeta do Sistema Solar e o mais proximo do Sol.",
            a0: 0.38709927, aDot: 0.00000037,
            e0: 0.20563593, eDot: 0.00001906,
            I0: 7.00497902, IDot: -0.00594749,
            L0: 252.25032350, LDot: 149472.67411175,
            wBar0: 77.45779628, wBarDot: 0.16047689,
            Omega0: 48.33076593, OmegaDot: -0.12534081
        },
        venus: {
            name: "Venus",
            color: "#e8cda0",
            radius: 5,
            realRadius: 6051.8,
            mass: "4.87 x 10^24 kg",
            orbitalPeriod: "224.7 dias",
            distanceFromSun: "0.72 UA",
            description: "Planeta mais quente do Sistema Solar, com atmosfera densa de CO2.",
            a0: 0.72333566, aDot: 0.00000390,
            e0: 0.00677672, eDot: -0.00004107,
            I0: 3.39467605, IDot: -0.00078890,
            L0: 181.97909950, LDot: 58517.81538729,
            wBar0: 131.60246718, wBarDot: 0.00268329,
            Omega0: 76.67984255, OmegaDot: -0.27769418
        },
        earth: {
            name: "Terra",
            color: "#4488ff",
            radius: 5,
            realRadius: 6371,
            mass: "5.97 x 10^24 kg",
            orbitalPeriod: "365.25 dias",
            distanceFromSun: "1.00 UA",
            description: "Nosso planeta, o unico conhecido com vida.",
            a0: 1.00000261, aDot: 0.00000562,
            e0: 0.01671123, eDot: -0.00004392,
            I0: -0.00001531, IDot: -0.01294668,
            L0: 100.46457166, LDot: 35999.37244981,
            wBar0: 102.93768193, wBarDot: 0.32327364,
            Omega0: 0.0, OmegaDot: 0.0
        },
        mars: {
            name: "Marte",
            color: "#dd4422",
            radius: 4,
            realRadius: 3389.5,
            mass: "6.42 x 10^23 kg",
            orbitalPeriod: "687 dias",
            distanceFromSun: "1.52 UA",
            description: "O Planeta Vermelho, alvo de futuras missoes tripuladas.",
            a0: 1.52371034, aDot: 0.00001847,
            e0: 0.09339410, eDot: 0.00007882,
            I0: 1.84969142, IDot: -0.00813131,
            L0: -4.55343205, LDot: 19140.30268499,
            wBar0: -23.94362959, wBarDot: 0.44441088,
            Omega0: 49.55953891, OmegaDot: -0.29257343
        },
        jupiter: {
            name: "Jupiter",
            color: "#d4a574",
            radius: 10,
            realRadius: 69911,
            mass: "1.90 x 10^27 kg",
            orbitalPeriod: "11.86 anos",
            distanceFromSun: "5.20 UA",
            description: "O maior planeta, com a Grande Mancha Vermelha.",
            a0: 5.20288700, aDot: -0.00011607,
            e0: 0.04838624, eDot: -0.00013253,
            I0: 1.30439695, IDot: -0.00183714,
            L0: 34.39644051, LDot: 3034.74612775,
            wBar0: 14.72847983, wBarDot: 0.21252668,
            Omega0: 100.47390909, OmegaDot: 0.20469106
        },
        saturn: {
            name: "Saturno",
            color: "#e8d590",
            radius: 9,
            realRadius: 58232,
            mass: "5.68 x 10^26 kg",
            orbitalPeriod: "29.46 anos",
            distanceFromSun: "9.54 UA",
            description: "Famoso por seus aneis espetaculares de gelo e rocha.",
            a0: 9.53667594, aDot: -0.00125060,
            e0: 0.05386179, eDot: -0.00050991,
            I0: 2.48599187, IDot: 0.00193609,
            L0: 49.95424423, LDot: 1222.49362201,
            wBar0: 92.59887831, wBarDot: -0.41897216,
            Omega0: 113.66242448, OmegaDot: -0.28867794
        },
        uranus: {
            name: "Urano",
            color: "#88ccdd",
            radius: 7,
            realRadius: 25362,
            mass: "8.68 x 10^25 kg",
            orbitalPeriod: "84.01 anos",
            distanceFromSun: "19.19 UA",
            description: "Gigante de gelo que gira de lado, com eixo inclinado a 98 graus.",
            a0: 19.18916464, aDot: -0.00196176,
            e0: 0.04725744, eDot: -0.00004397,
            I0: 0.77263783, IDot: -0.00242939,
            L0: 313.23810451, LDot: 428.48202785,
            wBar0: 170.95427630, wBarDot: 0.40805281,
            Omega0: 74.01692503, OmegaDot: 0.04240589
        },
        neptune: {
            name: "Netuno",
            color: "#4466ff",
            radius: 7,
            realRadius: 24622,
            mass: "1.02 x 10^26 kg",
            orbitalPeriod: "164.8 anos",
            distanceFromSun: "30.07 UA",
            description: "O planeta mais distante, com ventos de ate 2100 km/h.",
            a0: 30.06992276, aDot: 0.00026291,
            e0: 0.00859048, eDot: 0.00005105,
            I0: 1.77004347, IDot: 0.00035372,
            L0: -55.12002969, LDot: 218.45945325,
            wBar0: 44.96476227, wBarDot: -0.32241464,
            Omega0: 131.78422574, OmegaDot: -0.00508664
        }
    };

    const PLANET_KEYS = Object.keys(PLANET_ELEMENTS);

    // =========================================================================
    // STATE
    // =========================================================================
    const state = {
        // Time
        julianDate: dateToJulian(2026, 1, 1),
        playing: true,
        speed: 10, // days per second
        direction: 1, // 1 = forward, -1 = backward

        // View
        zoom: 50,
        offsetX: 0,
        offsetY: 0,
        dragging: false,
        dragStartX: 0,
        dragStartY: 0,
        dragOffsetX: 0,
        dragOffsetY: 0,

        // Display
        showOrbits: true,
        showLabels: true,
        showTrails: true,
        showDistances: false,

        // Trails
        trails: {},

        // Selected planet
        selectedPlanet: null,
        hoveredPlanet: null,

        // Stars
        stars: [],

        // Canvas
        canvas: null,
        ctx: null,
        width: 0,
        height: 0,

        // Animation
        lastTime: 0,
        controlsVisible: true
    };

    // Initialize trails
    PLANET_KEYS.forEach(function (key) {
        state.trails[key] = [];
    });

    // =========================================================================
    // DATE/TIME UTILITIES
    // =========================================================================

    function dateToJulian(year, month, day) {
        // Handles negative years (BCE dates)
        var a = Math.floor((14 - (month + 1)) / 12);
        var y = year + 4800 - a;
        var m = (month + 1) + 12 * a - 3;
        var jdn = day + Math.floor((153 * m + 2) / 5) + 365 * y +
            Math.floor(y / 4) - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
        return jdn;
    }

    function julianToDate(jd) {
        // Convert Julian Date to calendar date
        var z = Math.floor(jd + 0.5);
        var a = Math.floor((z - 1867216.25) / 36524.25);
        a = z + 1 + a - Math.floor(a / 4);
        var b = a + 1524;
        var c = Math.floor((b - 122.1) / 365.25);
        var d = Math.floor(365.25 * c);
        var e = Math.floor((b - d) / 30.6001);

        var day = b - d - Math.floor(30.6001 * e);
        var month = (e < 14) ? e - 1 : e - 13;
        var year = (month > 2) ? c - 4716 : c - 4715;

        return { year: year, month: month, day: day };
    }

    function formatDate(jd) {
        var date = julianToDate(jd);
        var absYear = Math.abs(date.year);
        var era = date.year < 0 ? "a.C." : "d.C.";

        if (absYear >= 1e9) {
            return (absYear / 1e9).toFixed(2) + " bilhoes de anos " + era;
        } else if (absYear >= 1e6) {
            return (absYear / 1e6).toFixed(1) + " milhoes de anos " + era;
        } else if (absYear >= 1e4) {
            return absYear.toLocaleString("pt-BR") + " " + era;
        }

        var dayStr = String(date.day).padStart(2, "0");
        var monthStr = String(date.month).padStart(2, "0");
        return dayStr + "/" + monthStr + "/" + absYear + " " + era;
    }

    function formatSolarAge(jd) {
        var date = julianToDate(jd);
        var yearsFromFormation = SOLAR_SYSTEM_AGE_YEARS + date.year;

        if (yearsFromFormation >= 1e9) {
            return "~" + (yearsFromFormation / 1e9).toFixed(3) + " bilhoes de anos";
        } else if (yearsFromFormation >= 1e6) {
            return "~" + (yearsFromFormation / 1e6).toFixed(1) + " milhoes de anos";
        } else {
            return "~" + yearsFromFormation.toLocaleString("pt-BR") + " anos";
        }
    }

    // =========================================================================
    // ORBITAL MECHANICS
    // =========================================================================

    function computePlanetPosition(planetKey, jd) {
        var p = PLANET_ELEMENTS[planetKey];
        var T = (jd - J2000) / 36525.0; // centuries from J2000

        // Compute current elements
        var a = p.a0 + p.aDot * T;
        var e = p.e0 + p.eDot * T;
        var I = (p.I0 + p.IDot * T) * DEG_TO_RAD;
        var L = p.L0 + p.LDot * T;
        var wBar = p.wBar0 + p.wBarDot * T;
        var Omega = (p.Omega0 + p.OmegaDot * T) * DEG_TO_RAD;

        // Argument of perihelion
        var w = (wBar - p.Omega0 - p.OmegaDot * T) * DEG_TO_RAD;

        // Mean anomaly
        var M = (L - wBar) % 360;
        if (M < 0) M += 360;
        M *= DEG_TO_RAD;

        // Clamp eccentricity
        e = Math.max(0.0001, Math.min(e, 0.99));

        // Solve Kepler's equation: E - e*sin(E) = M (Newton's method)
        var E = M;
        for (var i = 0; i < 20; i++) {
            var dE = (E - e * Math.sin(E) - M) / (1 - e * Math.cos(E));
            E -= dE;
            if (Math.abs(dE) < 1e-10) break;
        }

        // True anomaly
        var cosE = Math.cos(E);
        var sinE = Math.sin(E);
        var nu = Math.atan2(
            Math.sqrt(1 - e * e) * sinE,
            cosE - e
        );

        // Distance from sun
        var r = a * (1 - e * cosE);

        // Heliocentric coordinates in orbital plane
        var xOrbital = r * Math.cos(nu);
        var yOrbital = r * Math.sin(nu);

        // Rotate to ecliptic coordinates
        var cosW = Math.cos(w);
        var sinW = Math.sin(w);
        var cosO = Math.cos(Omega);
        var sinO = Math.sin(Omega);
        var cosI = Math.cos(I);

        var x = (cosW * cosO - sinW * sinO * cosI) * xOrbital +
            (-sinW * cosO - cosW * sinO * cosI) * yOrbital;
        var y = (cosW * sinO + sinW * cosO * cosI) * xOrbital +
            (-sinW * sinO + cosW * cosO * cosI) * yOrbital;

        return { x: x, y: y, r: r, a: a, e: e, nu: nu };
    }

    function computeOrbitPath(planetKey, jd, numPoints) {
        numPoints = numPoints || 120;
        var p = PLANET_ELEMENTS[planetKey];
        var T = (jd - J2000) / 36525.0;

        var a = p.a0 + p.aDot * T;
        var e = p.e0 + p.eDot * T;
        var I = (p.I0 + p.IDot * T) * DEG_TO_RAD;
        var wBar = p.wBar0 + p.wBarDot * T;
        var Omega = (p.Omega0 + p.OmegaDot * T) * DEG_TO_RAD;
        var w = (wBar - p.Omega0 - p.OmegaDot * T) * DEG_TO_RAD;

        e = Math.max(0.0001, Math.min(e, 0.99));

        var cosW = Math.cos(w);
        var sinW = Math.sin(w);
        var cosO = Math.cos(Omega);
        var sinO = Math.sin(Omega);
        var cosI = Math.cos(I);

        var points = [];
        for (var i = 0; i <= numPoints; i++) {
            var nu = (i / numPoints) * TWO_PI;
            var r = a * (1 - e * e) / (1 + e * Math.cos(nu));

            var xOrbital = r * Math.cos(nu);
            var yOrbital = r * Math.sin(nu);

            var x = (cosW * cosO - sinW * sinO * cosI) * xOrbital +
                (-sinW * cosO - cosW * sinO * cosI) * yOrbital;
            var y = (cosW * sinO + sinW * cosO * cosI) * xOrbital +
                (-sinW * sinO + cosW * cosO * cosI) * yOrbital;

            points.push({ x: x, y: y });
        }

        return points;
    }

    // =========================================================================
    // RENDERING
    // =========================================================================

    function generateStars() {
        state.stars = [];
        for (var i = 0; i < 600; i++) {
            state.stars.push({
                x: Math.random(),
                y: Math.random(),
                size: Math.random() * 1.8 + 0.3,
                brightness: Math.random() * 0.6 + 0.4,
                twinkleSpeed: Math.random() * 0.003 + 0.001,
                twinkleOffset: Math.random() * TWO_PI
            });
        }
    }

    function worldToScreen(wx, wy) {
        var scale = state.zoom * AU_SCALE / 50;
        var cx = state.width / 2 + state.offsetX;
        var cy = state.height / 2 + state.offsetY;
        return {
            x: cx + wx * scale,
            y: cy + wy * scale
        };
    }

    function screenToWorld(sx, sy) {
        var scale = state.zoom * AU_SCALE / 50;
        var cx = state.width / 2 + state.offsetX;
        var cy = state.height / 2 + state.offsetY;
        return {
            x: (sx - cx) / scale,
            y: (sy - cy) / scale
        };
    }

    function drawStars(ctx, time) {
        for (var i = 0; i < state.stars.length; i++) {
            var star = state.stars[i];
            var twinkle = 0.6 + 0.4 * Math.sin(time * star.twinkleSpeed + star.twinkleOffset);
            var alpha = star.brightness * twinkle;

            ctx.fillStyle = "rgba(255, 255, 255, " + alpha + ")";
            ctx.beginPath();
            ctx.arc(
                star.x * state.width,
                star.y * state.height,
                star.size, 0, TWO_PI
            );
            ctx.fill();
        }
    }

    function drawSun(ctx) {
        var sunPos = worldToScreen(0, 0);
        var sunRadius = Math.max(8, 14 * state.zoom / 50);

        // Glow
        var gradient = ctx.createRadialGradient(
            sunPos.x, sunPos.y, 0,
            sunPos.x, sunPos.y, sunRadius * 4
        );
        gradient.addColorStop(0, "rgba(255, 220, 50, 0.8)");
        gradient.addColorStop(0.2, "rgba(255, 180, 30, 0.4)");
        gradient.addColorStop(0.5, "rgba(255, 140, 0, 0.1)");
        gradient.addColorStop(1, "rgba(255, 100, 0, 0)");

        ctx.fillStyle = gradient;
        ctx.beginPath();
        ctx.arc(sunPos.x, sunPos.y, sunRadius * 4, 0, TWO_PI);
        ctx.fill();

        // Sun body
        var bodyGradient = ctx.createRadialGradient(
            sunPos.x - sunRadius * 0.2, sunPos.y - sunRadius * 0.2, 0,
            sunPos.x, sunPos.y, sunRadius
        );
        bodyGradient.addColorStop(0, "#fff8e0");
        bodyGradient.addColorStop(0.5, "#ffdd44");
        bodyGradient.addColorStop(1, "#ff8800");

        ctx.fillStyle = bodyGradient;
        ctx.beginPath();
        ctx.arc(sunPos.x, sunPos.y, sunRadius, 0, TWO_PI);
        ctx.fill();

        if (state.showLabels) {
            ctx.fillStyle = "#ffdd88";
            ctx.font = "12px 'Segoe UI', sans-serif";
            ctx.textAlign = "center";
            ctx.fillText("Sol", sunPos.x, sunPos.y + sunRadius + 16);
        }
    }

    function drawOrbit(ctx, planetKey) {
        var points = computeOrbitPath(planetKey, state.julianDate, 180);
        var p = PLANET_ELEMENTS[planetKey];

        ctx.strokeStyle = "rgba(" + hexToRgb(p.color) + ", 0.2)";
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();

        for (var i = 0; i < points.length; i++) {
            var sp = worldToScreen(points[i].x, points[i].y);
            if (i === 0) {
                ctx.moveTo(sp.x, sp.y);
            } else {
                ctx.lineTo(sp.x, sp.y);
            }
        }

        ctx.stroke();
        ctx.setLineDash([]);
    }

    function drawTrail(ctx, planetKey) {
        var trail = state.trails[planetKey];
        if (trail.length < 2) return;

        var p = PLANET_ELEMENTS[planetKey];
        var rgb = hexToRgb(p.color);

        ctx.lineWidth = 1.5;
        ctx.lineCap = "round";

        for (var i = 1; i < trail.length; i++) {
            var alpha = (i / trail.length) * 0.7;
            ctx.strokeStyle = "rgba(" + rgb + ", " + alpha + ")";
            ctx.beginPath();

            var p1 = worldToScreen(trail[i - 1].x, trail[i - 1].y);
            var p2 = worldToScreen(trail[i].x, trail[i].y);

            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
        }
    }

    function drawPlanet(ctx, planetKey, pos) {
        var p = PLANET_ELEMENTS[planetKey];
        var sp = worldToScreen(pos.x, pos.y);
        var r = Math.max(p.radius * Math.sqrt(state.zoom / 50), 2.5);

        // Planet glow
        var glowGradient = ctx.createRadialGradient(
            sp.x, sp.y, 0,
            sp.x, sp.y, r * 3
        );
        glowGradient.addColorStop(0, p.color + "60");
        glowGradient.addColorStop(1, p.color + "00");
        ctx.fillStyle = glowGradient;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, r * 3, 0, TWO_PI);
        ctx.fill();

        // Planet body
        var bodyGradient = ctx.createRadialGradient(
            sp.x - r * 0.3, sp.y - r * 0.3, 0,
            sp.x, sp.y, r
        );
        bodyGradient.addColorStop(0, lightenColor(p.color, 40));
        bodyGradient.addColorStop(1, p.color);
        ctx.fillStyle = bodyGradient;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, r, 0, TWO_PI);
        ctx.fill();

        // Saturn rings
        if (planetKey === "saturn") {
            ctx.strokeStyle = "rgba(232, 213, 144, 0.5)";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.ellipse(sp.x, sp.y, r * 2.2, r * 0.7, -0.3, 0, TWO_PI);
            ctx.stroke();
        }

        // Label
        if (state.showLabels) {
            ctx.fillStyle = "#ccc";
            ctx.font = "11px 'Segoe UI', sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(p.name, sp.x, sp.y + r + 14);
        }

        // Distance
        if (state.showDistances) {
            ctx.fillStyle = "#888";
            ctx.font = "10px 'Segoe UI', sans-serif";
            ctx.textAlign = "center";
            ctx.fillText(pos.r.toFixed(2) + " UA", sp.x, sp.y + r + 26);
        }

        // Highlight if hovered/selected
        if (state.hoveredPlanet === planetKey || state.selectedPlanet === planetKey) {
            ctx.strokeStyle = "#ffffff88";
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, r + 4, 0, TWO_PI);
            ctx.stroke();
        }

        return { screenX: sp.x, screenY: sp.y, radius: r };
    }

    function drawAsteroidBelt(ctx) {
        var scale = state.zoom * AU_SCALE / 50;
        if (scale < 2) return; // don't draw at very low zoom

        var cx = state.width / 2 + state.offsetX;
        var cy = state.height / 2 + state.offsetY;
        var innerR = 2.2 * scale;
        var outerR = 3.2 * scale;

        ctx.fillStyle = "rgba(150, 140, 120, 0.15)";
        // Draw sparse dots for the belt
        var numDots = Math.min(200, Math.floor(state.zoom * 2));
        for (var i = 0; i < numDots; i++) {
            var angle = (i / numDots) * TWO_PI + Math.sin(i * 137.508) * 0.5;
            var dist = innerR + (outerR - innerR) * (0.3 + 0.7 * Math.abs(Math.sin(i * 2.39)));
            var px = cx + Math.cos(angle) * dist;
            var py = cy + Math.sin(angle) * dist;
            var size = Math.random() * 1.2 + 0.3;
            ctx.beginPath();
            ctx.arc(px, py, size, 0, TWO_PI);
            ctx.fill();
        }
    }

    // =========================================================================
    // MAIN RENDER LOOP
    // =========================================================================

    var planetScreenPositions = {};

    function render(timestamp) {
        var ctx = state.ctx;
        var dt = (timestamp - state.lastTime) / 1000;
        state.lastTime = timestamp;

        // Update time
        if (state.playing && dt < 1) {
            state.julianDate += state.speed * state.direction * dt;
        }

        // Clear
        ctx.fillStyle = "#050510";
        ctx.fillRect(0, 0, state.width, state.height);

        // Stars
        drawStars(ctx, timestamp);

        // Asteroid belt
        drawAsteroidBelt(ctx);

        // Draw orbits
        if (state.showOrbits) {
            for (var i = 0; i < PLANET_KEYS.length; i++) {
                drawOrbit(ctx, PLANET_KEYS[i]);
            }
        }

        // Compute positions and draw
        var positions = {};
        for (var j = 0; j < PLANET_KEYS.length; j++) {
            var key = PLANET_KEYS[j];
            positions[key] = computePlanetPosition(key, state.julianDate);
        }

        // Draw trails
        if (state.showTrails) {
            for (var k = 0; k < PLANET_KEYS.length; k++) {
                drawTrail(ctx, PLANET_KEYS[k]);
            }
        }

        // Update trails
        if (state.playing) {
            for (var t = 0; t < PLANET_KEYS.length; t++) {
                var tKey = PLANET_KEYS[t];
                var trail = state.trails[tKey];
                trail.push({ x: positions[tKey].x, y: positions[tKey].y });
                var maxTrailLen = Math.min(300, Math.max(60, Math.floor(200 / Math.max(1, state.speed / 30))));
                while (trail.length > maxTrailLen) {
                    trail.shift();
                }
            }
        }

        // Sun
        drawSun(ctx);

        // Planets
        planetScreenPositions = {};
        for (var m = 0; m < PLANET_KEYS.length; m++) {
            var pKey = PLANET_KEYS[m];
            planetScreenPositions[pKey] = drawPlanet(ctx, pKey, positions[pKey]);
        }

        // Update UI
        updateInfoBar();

        requestAnimationFrame(render);
    }

    // =========================================================================
    // UI UPDATES
    // =========================================================================

    function updateInfoBar() {
        document.getElementById("current-date").textContent = formatDate(state.julianDate);
        document.getElementById("solar-age").textContent = formatSolarAge(state.julianDate);

        var date = julianToDate(state.julianDate);
        document.getElementById("current-era").textContent = "";
    }

    function updateSpeedLabel() {
        var s = state.speed;
        var label;
        if (s < 365) {
            label = s.toFixed(0) + " dias/s";
        } else if (s < 365 * 1000) {
            label = (s / 365.25).toFixed(1) + " anos/s";
        } else if (s < 365 * 1e6) {
            label = (s / 365250).toFixed(0) + " mil anos/s";
        } else {
            label = (s / 365.25e6).toFixed(1) + " M anos/s";
        }
        document.getElementById("speed-label").textContent = label;
    }

    // =========================================================================
    // EVENT HANDLERS
    // =========================================================================

    function setupEventHandlers() {
        var canvas = state.canvas;

        // Mouse wheel zoom
        canvas.addEventListener("wheel", function (e) {
            e.preventDefault();
            var zoomFactor = e.deltaY > 0 ? 0.9 : 1.1;
            state.zoom = Math.max(1, Math.min(200, state.zoom * zoomFactor));
            document.getElementById("zoom-slider").value = state.zoom;
        }, { passive: false });

        // Mouse drag
        canvas.addEventListener("mousedown", function (e) {
            state.dragging = true;
            state.dragStartX = e.clientX;
            state.dragStartY = e.clientY;
            state.dragOffsetX = state.offsetX;
            state.dragOffsetY = state.offsetY;
        });

        window.addEventListener("mousemove", function (e) {
            if (state.dragging) {
                state.offsetX = state.dragOffsetX + (e.clientX - state.dragStartX);
                state.offsetY = state.dragOffsetY + (e.clientY - state.dragStartY);
            }

            // Hover detection
            var hovered = findPlanetAt(e.clientX, e.clientY);
            state.hoveredPlanet = hovered;
            state.canvas.style.cursor = hovered ? "pointer" : (state.dragging ? "grabbing" : "grab");

            if (hovered) {
                showPlanetInfo(hovered, e.clientX, e.clientY);
            } else if (!state.selectedPlanet) {
                hidePlanetInfo();
            }
        });

        window.addEventListener("mouseup", function () {
            state.dragging = false;
        });

        // Click on planet
        canvas.addEventListener("click", function (e) {
            var clicked = findPlanetAt(e.clientX, e.clientY);
            if (clicked) {
                state.selectedPlanet = clicked;
                showPlanetInfo(clicked, e.clientX, e.clientY);
            } else {
                state.selectedPlanet = null;
                hidePlanetInfo();
            }
        });

        // Touch support
        var touchStartDist = 0;
        var touchStartZoom = 0;

        canvas.addEventListener("touchstart", function (e) {
            if (e.touches.length === 1) {
                state.dragging = true;
                state.dragStartX = e.touches[0].clientX;
                state.dragStartY = e.touches[0].clientY;
                state.dragOffsetX = state.offsetX;
                state.dragOffsetY = state.offsetY;
            } else if (e.touches.length === 2) {
                touchStartDist = Math.hypot(
                    e.touches[1].clientX - e.touches[0].clientX,
                    e.touches[1].clientY - e.touches[0].clientY
                );
                touchStartZoom = state.zoom;
            }
            e.preventDefault();
        }, { passive: false });

        canvas.addEventListener("touchmove", function (e) {
            if (e.touches.length === 1 && state.dragging) {
                state.offsetX = state.dragOffsetX + (e.touches[0].clientX - state.dragStartX);
                state.offsetY = state.dragOffsetY + (e.touches[0].clientY - state.dragStartY);
            } else if (e.touches.length === 2) {
                var dist = Math.hypot(
                    e.touches[1].clientX - e.touches[0].clientX,
                    e.touches[1].clientY - e.touches[0].clientY
                );
                state.zoom = Math.max(1, Math.min(200, touchStartZoom * (dist / touchStartDist)));
                document.getElementById("zoom-slider").value = state.zoom;
            }
            e.preventDefault();
        }, { passive: false });

        canvas.addEventListener("touchend", function () {
            state.dragging = false;
        });

        // Keyboard
        window.addEventListener("keydown", function (e) {
            if (e.target.tagName === "INPUT" || e.target.tagName === "SELECT") return;

            switch (e.code) {
                case "Space":
                    e.preventDefault();
                    togglePlay();
                    break;
                case "Equal":
                case "NumpadAdd":
                    state.speed = Math.min(365.25 * 1e8, state.speed * 2);
                    document.getElementById("speed-slider").value = speedToSlider(state.speed);
                    updateSpeedLabel();
                    break;
                case "Minus":
                case "NumpadSubtract":
                    state.speed = Math.max(1, state.speed / 2);
                    document.getElementById("speed-slider").value = speedToSlider(state.speed);
                    updateSpeedLabel();
                    break;
                case "ArrowRight":
                    state.direction = 1;
                    break;
                case "ArrowLeft":
                    state.direction = -1;
                    break;
            }
        });

        // Control buttons
        document.getElementById("btn-play").addEventListener("click", togglePlay);

        document.getElementById("btn-forward").addEventListener("click", function () {
            state.direction = 1;
            if (!state.playing) togglePlay();
        });

        document.getElementById("btn-rewind").addEventListener("click", function () {
            state.direction = -1;
            if (!state.playing) togglePlay();
        });

        // Speed slider (logarithmic)
        document.getElementById("speed-slider").addEventListener("input", function () {
            state.speed = sliderToSpeed(parseFloat(this.value));
            updateSpeedLabel();
        });

        // Zoom slider
        document.getElementById("zoom-slider").addEventListener("input", function () {
            state.zoom = parseFloat(this.value);
        });

        // Date navigation
        document.getElementById("btn-goto").addEventListener("click", function () {
            var year = parseInt(document.getElementById("year-input").value, 10);
            var month = parseInt(document.getElementById("month-input").value, 10);
            var day = parseInt(document.getElementById("day-input").value, 10);
            if (!isNaN(year) && !isNaN(month) && !isNaN(day)) {
                state.julianDate = dateToJulian(year, month, day);
                clearTrails();
            }
        });

        // Epoch buttons
        var epochBtns = document.querySelectorAll(".epoch-btn");
        for (var i = 0; i < epochBtns.length; i++) {
            epochBtns[i].addEventListener("click", function () {
                var year = parseInt(this.getAttribute("data-year"), 10);
                state.julianDate = dateToJulian(year, 0, 1);
                document.getElementById("year-input").value = year;
                clearTrails();

                // Auto-adjust speed for distant epochs
                var absYear = Math.abs(year);
                if (absYear > 1e8) {
                    state.speed = 365.25 * 1e7;
                } else if (absYear > 1e6) {
                    state.speed = 365.25 * 1e5;
                } else if (absYear > 10000) {
                    state.speed = 365.25 * 100;
                } else {
                    state.speed = 10;
                }
                document.getElementById("speed-slider").value = speedToSlider(state.speed);
                updateSpeedLabel();
            });
        }

        // Display toggles
        document.getElementById("show-orbits").addEventListener("change", function () {
            state.showOrbits = this.checked;
        });
        document.getElementById("show-labels").addEventListener("change", function () {
            state.showLabels = this.checked;
        });
        document.getElementById("show-trails").addEventListener("change", function () {
            state.showTrails = this.checked;
        });
        document.getElementById("show-distances").addEventListener("change", function () {
            state.showDistances = this.checked;
        });

        // Toggle controls
        document.getElementById("toggle-controls").addEventListener("click", function () {
            state.controlsVisible = !state.controlsVisible;
            document.getElementById("controls").classList.toggle("collapsed", !state.controlsVisible);
        });

        // Help
        document.getElementById("help-btn").addEventListener("click", function () {
            document.getElementById("help-modal").classList.remove("hidden");
        });
        document.getElementById("close-help").addEventListener("click", function () {
            document.getElementById("help-modal").classList.add("hidden");
        });

        // Resize
        window.addEventListener("resize", resizeCanvas);
    }

    function togglePlay() {
        state.playing = !state.playing;
        document.getElementById("btn-play").innerHTML = state.playing ? "&#10074;&#10074;" : "&#9654;";
    }

    function clearTrails() {
        PLANET_KEYS.forEach(function (key) {
            state.trails[key] = [];
        });
    }

    // Speed slider: logarithmic mapping (1 = 1 day/s, 100 = ~36.5M years/s)
    function sliderToSpeed(val) {
        // 1 -> 1 day/s, 100 -> 365.25 * 1e8 days/s
        return Math.pow(10, (val - 1) / 99 * 10.5);
    }

    function speedToSlider(speed) {
        return (Math.log10(speed) / 10.5) * 99 + 1;
    }

    function findPlanetAt(mx, my) {
        for (var i = 0; i < PLANET_KEYS.length; i++) {
            var key = PLANET_KEYS[i];
            var sp = planetScreenPositions[key];
            if (!sp) continue;
            var dist = Math.hypot(mx - sp.screenX, my - sp.screenY);
            if (dist < sp.radius + 10) {
                return key;
            }
        }
        return null;
    }

    function showPlanetInfo(planetKey, mx, my) {
        var p = PLANET_ELEMENTS[planetKey];
        var pos = computePlanetPosition(planetKey, state.julianDate);
        var el = document.getElementById("planet-info");
        el.classList.remove("hidden");

        document.getElementById("planet-name").textContent = p.name;
        document.getElementById("planet-details").innerHTML =
            "<div>" + p.description + "</div>" +
            "<div><strong>Raio:</strong> " + p.realRadius.toLocaleString("pt-BR") + " km</div>" +
            "<div><strong>Massa:</strong> " + p.mass + "</div>" +
            "<div><strong>Periodo orbital:</strong> " + p.orbitalPeriod + "</div>" +
            "<div><strong>Distancia media:</strong> " + p.distanceFromSun + "</div>" +
            "<div><strong>Distancia atual:</strong> " + pos.r.toFixed(4) + " UA</div>";

        // Position tooltip
        var x = mx + 20;
        var y = my - 20;
        if (x + 220 > state.width) x = mx - 230;
        if (y + 200 > state.height) y = state.height - 210;
        if (y < 10) y = 10;

        el.style.left = x + "px";
        el.style.top = y + "px";
    }

    function hidePlanetInfo() {
        document.getElementById("planet-info").classList.add("hidden");
    }

    // =========================================================================
    // UTILITIES
    // =========================================================================

    function hexToRgb(hex) {
        var r = parseInt(hex.slice(1, 3), 16);
        var g = parseInt(hex.slice(3, 5), 16);
        var b = parseInt(hex.slice(5, 7), 16);
        return r + ", " + g + ", " + b;
    }

    function lightenColor(hex, amount) {
        var r = Math.min(255, parseInt(hex.slice(1, 3), 16) + amount);
        var g = Math.min(255, parseInt(hex.slice(3, 5), 16) + amount);
        var b = Math.min(255, parseInt(hex.slice(5, 7), 16) + amount);
        return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
    }

    // =========================================================================
    // INITIALIZATION
    // =========================================================================

    function resizeCanvas() {
        state.canvas.width = window.innerWidth;
        state.canvas.height = window.innerHeight;
        state.width = state.canvas.width;
        state.height = state.canvas.height;
    }

    function init() {
        state.canvas = document.getElementById("solarCanvas");
        state.ctx = state.canvas.getContext("2d");

        resizeCanvas();
        generateStars();
        setupEventHandlers();
        updateSpeedLabel();

        // Start animation
        state.lastTime = performance.now();
        requestAnimationFrame(render);
    }

    // Start when DOM is ready
    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
