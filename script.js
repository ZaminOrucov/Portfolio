document.addEventListener('DOMContentLoaded', () => {
    const $ = (s) => document.querySelector(s);
    const $$ = (s) => [...document.querySelectorAll(s)];
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mobile = matchMedia('(max-width: 768px)');

    // Hamburger menyu
    const burger = $('#burger'), drawer = $('#drawer');
    const setMenu = (open) => {
        burger.classList.toggle('open', open);
        drawer.classList.toggle('open', open);
        burger.setAttribute('aria-expanded', open);
        document.body.classList.toggle('locked', open);
    };
    burger.onclick = () => setMenu(!drawer.classList.contains('open'));
    drawer.addEventListener('click', (e) => { if (e.target.closest('a, button')) setMenu(false); });
    matchMedia('(min-width: 1081px)').addEventListener('change', () => setMenu(false));

    // Əlaqə pəncərəsi
    const modal = $('#contactModal');
    const setModal = (open) => {
        modal.classList.toggle('open', open);
        document.body.classList.toggle('locked', open);
    };
    $$('.js-contact').forEach(b => b.addEventListener('click', () => setModal(true)));
    $('.close-btn').onclick = () => setModal(false);
    modal.addEventListener('click', (e) => { if (e.target === modal) setModal(false); });
    addEventListener('keydown', (e) => { if (e.key === 'Escape') { setModal(false); setMenu(false); } });

    // Qaranlıq / işıqlı rejim
    const themeIcon = $('#themeBtn i');
    const applyTheme = (dark) => {
        document.documentElement.dataset.theme = dark ? 'dark' : 'light';
        themeIcon.className = dark ? 'fas fa-sun' : 'fas fa-moon';
    };
    applyTheme(document.documentElement.dataset.theme === 'dark');
    $('#themeBtn').onclick = () => {
        const dark = document.documentElement.dataset.theme !== 'dark';
        applyTheme(dark);
        try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (e) {}
    };

    // Scroll: proqres xətti, navbar, aktiv bölmə
    const sections = $$('#home, section[id]');
    const onScroll = () => {
        const max = document.documentElement.scrollHeight - innerHeight;
        $('#progress').style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
        $('.navbar').classList.toggle('scrolled', scrollY > 30);
        $('#toTop').classList.toggle('show', scrollY > 600);
        let id = 'home';
        sections.forEach(s => { if (s.getBoundingClientRect().top < innerHeight * 0.4) id = s.id; });
        $$('.nav-links a, .drawer a[href^="#"]').forEach(a => a.classList.toggle('active', a.hash === '#' + id));
        const tabId = id === 'about' ? 'home' : id;
        $$('.tabbar a').forEach(a => a.classList.toggle('active', a.hash === '#' + tabId));
    };
    addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    $('#toTop').onclick = () => scrollTo({ top: 0, behavior: 'smooth' });

    // Görünəndə animasiya və rəqəm sayğacı
    const count = (el) => {
        const end = +el.dataset.count, start = performance.now();
        const step = (now) => {
            const p = Math.min((now - start) / 1400, 1);
            el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3)));
            if (p < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    };
    const io = new IntersectionObserver((entries) => entries.forEach(en => {
        if (!en.isIntersecting) return;
        en.target.classList.add('shown');
        const n = en.target.querySelector('[data-count]');
        if (n && !calm) count(n);
        io.unobserve(en.target);
    }), { threshold: 0.08 });
    $$('.reveal').forEach(el => io.observe(el));

    // Yazı effekti
    if (!calm) {
        const words = ['Java · .NET · Data', 'C# & ASP.NET Core', 'Power BI & SQL', 'Swift & iOS', 'Proqramlaşdırma təlimçisi'];
        const out = $('#typed');
        let w = 0, i = words[0].length, del = true;
        const type = () => {
            i += del ? -1 : 1;
            out.textContent = words[w].slice(0, i);
            let wait = del ? 35 : 75;
            if (!del && i === words[w].length) { del = true; wait = 1600; }
            else if (del && i === 0) { del = false; w = (w + 1) % words.length; }
            setTimeout(type, wait);
        };
        setTimeout(type, 1800);
    }

    // Haqqımda (mobil)
    $('#aboutMore').onclick = (e) => {
        const full = $('#aboutCard').classList.toggle('full');
        e.target.textContent = full ? 'Yığ' : 'Davamını oxu';
    };

    // İş təcrübəsi akkordeonu
    const jobs = $$('.job');
    const openJob = (job, open) => {
        job.classList.toggle('open', open);
        job.querySelector('button').setAttribute('aria-expanded', open);
    };
    jobs.forEach(j => j.querySelector('button').onclick = () => openJob(j, !j.classList.contains('open')));
    openJob(jobs[0], true);

    // Sürüşən kartlar üçün nöqtələr
    const dotUpdaters = {};
    $$('.dots').forEach(dots => {
        const track = document.getElementById(dots.dataset.for);
        const cards = () => [...track.children].filter(c => !c.hidden);
        const mark = () => {
            const list = cards();
            if (!list.length || !mobile.matches) return;
            const end = track.scrollLeft + track.clientWidth >= track.scrollWidth - 4;
            const step = list.length > 1 ? list[1].offsetLeft - list[0].offsetLeft : 1;
            const idx = end ? list.length - 1 : Math.round(track.scrollLeft / step);
            [...dots.children].forEach((d, i) => d.classList.toggle('on', i === idx));
        };
        const build = () => { dots.innerHTML = cards().map(() => '<span></span>').join(''); track.scrollLeft = 0; mark(); };
        track.addEventListener('scroll', mark, { passive: true });
        mobile.addEventListener('change', build);
        dotUpdaters[track.id] = build;
        build();
    });

    // Filtrlər
    const activate = (box, chip) => box.querySelectorAll('.chip').forEach(c => c.classList.toggle('active', c === chip));
    $('#skillChips').addEventListener('click', (e) => {
        const chip = e.target.closest('.chip');
        if (!chip) return;
        activate($('#skillChips'), chip);
        $$('.skill-card').forEach(c => {
            c.hidden = chip.dataset.cat !== 'all' && !c.dataset.cat.split(' ').includes(chip.dataset.cat);
            if (!c.hidden) c.classList.add('shown');
        });
        dotUpdaters.skillGrid();
    });

    let year = 'all', expanded = false;
    const showCerts = () => {
        const limit = mobile.matches ? 5 : 6;
        let n = 0;
        $$('.cert-card').forEach(c => {
            const match = year === 'all' || c.dataset.year === year;
            c.hidden = !match || (year === 'all' && !expanded && n >= limit);
            if (match) n++;
        });
        const more = $('#certMore');
        more.hidden = year !== 'all';
        more.textContent = expanded ? 'Daha az göstər' : `Hamısını göstər (${n})`;
    };
    $('#certChips').addEventListener('click', (e) => {
        const chip = e.target.closest('.chip');
        if (!chip) return;
        activate($('#certChips'), chip);
        year = chip.dataset.year;
        showCerts();
    });
    $('#certMore').onclick = () => {
        expanded = !expanded;
        showCerts();
        if (!expanded) $('#certificates').scrollIntoView();
    };
    mobile.addEventListener('change', showCerts);
    showCerts();

    // Kartların 3D əyilməsi (yalnız siçan ilə)
    if (!calm && matchMedia('(hover: hover)').matches) {
        $$('.tilt').forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const r = card.getBoundingClientRect();
                const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
                card.style.transform = `perspective(700px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg)`;
            });
            card.addEventListener('mouseleave', () => card.style.transform = '');
        });
    }

    // Hero fonunda hərəkət edən şəbəkə
    const canvas = $('#net'), ctx = canvas.getContext('2d');
    let dots = [], visible = true, frame = 0;
    const resize = () => {
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
        dots = Array.from({ length: Math.min(70, Math.floor(canvas.width / 18)) }, () => ({
            x: Math.random() * canvas.width, y: Math.random() * canvas.height,
            vx: (Math.random() - 0.5) * 0.5, vy: (Math.random() - 0.5) * 0.5
        }));
        draw();
    };
    const draw = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = ctx.strokeStyle = '#3ba9ff';
        dots.forEach((a, i) => {
            ctx.globalAlpha = 0.8;
            ctx.beginPath(); ctx.arc(a.x, a.y, 2, 0, 7); ctx.fill();
            for (const b of dots.slice(i + 1)) {
                const d = Math.hypot(a.x - b.x, a.y - b.y);
                if (d < 120) {
                    ctx.globalAlpha = (1 - d / 120) * 0.6;
                    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
                }
            }
        });
    };
    const loop = () => {
        dots.forEach(d => {
            d.x += d.vx; d.y += d.vy;
            if (d.x < 0 || d.x > canvas.width) d.vx *= -1;
            if (d.y < 0 || d.y > canvas.height) d.vy *= -1;
        });
        draw();
        frame = visible ? requestAnimationFrame(loop) : 0;
    };
    let lastWidth = 0;
    addEventListener('resize', () => { if (innerWidth !== lastWidth) { lastWidth = innerWidth; resize(); } });
    lastWidth = innerWidth;
    resize();
    if (!calm) new IntersectionObserver(([en]) => {
        visible = en.isIntersecting;
        if (visible && !frame) loop();
    }).observe(canvas);
});
