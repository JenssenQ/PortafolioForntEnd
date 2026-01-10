document.addEventListener('DOMContentLoaded', function(){
    const themeToggle = document.getElementById('themeToggle');
    const hmtl = document.documentElement;
    const icon = themeToggle.querySelector('i');

    const savedTheme = localStorage.getItem('theme');
    const preferDark = window.matchMedia('(prefers-color-scheme: dark').matches;

    //Por si el sistema del usuario tiene tema oscuro predeterminado

    if (savedTheme === 'dark' || (!savedTheme && preferDark)){
        hmtl.classList.add('dark');
        icon.classList.replace('fa-moon', 'fa-sun');
        document.querySelector('meta[name="theme-color"]').setAttribute('content', '#000000');
    }

    //Cambio de tema al darle click al incono
    themeToggle.addEventListener('click', function(){
        hmtl.classList.toggle('dark');

        if (hmtl.classList.contains('dark')){
            icon.classList.replace('fa-moon', 'fa-sun');
            localStorage.setItem('theme' , 'dark');
            document.querySelector('meta[name="theme-color"]').setAttribute('content', '#000000');
        }else{
            icon.classList.replace('fa-sun', 'fa-moon');
            localStorage.setItem('theme' , 'light');
            document.querySelector('meta[name="theme-color"]').setAttribute('content', '#0070f3');
        }
    });

    // Navegacion Celular
    const menuToggle = document.getElementById('menuToggle');
    const closeMenu = document.getElementById('closeMenu');
    const mobileMenu = document.getElementById('mobileMenu');

    if(menuToggle && closeMenu && mobileMenu) {
        menuToggle.addEventListener('click', function() {
            mobileMenu.classList.remove('translate-x-full');
            document.body.classList.add('overflow-hidden');
        });

        closeMenu.addEventListener('click', function() {
            mobileMenu.classList.add('translate-x-full');
            document.body.classList.remove('overflow-hidden');
        });

        //Cerrar el menu del celular cuando le de a un link/seccion
        const mobileLinks = mobileMenu.querySelectorAll('a');
        mobileLinks.forEach(link => {
            link.addEventListener('click', function(){
                mobileMenu.classList.add('translate-x-full');
                document.body.classList.remove('overflow-hidden');
            });
        });
    }

    // smooth scroll
    document.querySelectorAll('a[href^="#"').forEach(anchor => {anchor.addEventListener('click', function(e){

            const targetId = this.getAttribute('href');
            const targetElement = document.querySelector(targetId);

            if(targetElement){
                const headerHeight = document.querySelector('header').offsetHeight;
                const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - headerHeight;

                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });

    //Eventos al scrollear para el header shadow y animaciones
    const header = document.querySelector('header');
    const sections = document.querySelectorAll('section');

    function checkScroll(){
        //Header shadow
        if (window.scrollY > 0) {
            header.classList.add('shadow-md');
        }else{
            header.classList.remove('shadow-md');
        }

        //Animaciones para las secciones al scrolear
        sections.forEach(section => {
            const sectionTop = section.getBoundingClientRect().top;
            const windowHeight = window.innerHeight;

            if(sectionTop < windowHeight * 0.85){
                section.classList.add('opacity-100', 'translate-y-0');
                section.classList.remove('opacity-0', 'translate-y-4');
            }
        });
    }

    window.addEventListener('scroll', checkScroll);
    checkScroll();

    //intersction observer para las animaciones
    const observerOptions = {
        root: null,
        rootMargin: '0px',
        threshold: 0.1
    };

    const obverser = new IntersectionObserver((entries, obverser) => {
        entries.forEach(entry => {
            if(entry.isIntersecting){
                entry.target.classList.add('opacity-100', 'translate-y-0');
                entry.target.classList.remove('opacity-0', 'translate-y-4');
                //parar las animaciones cuando el obverser este triggered
                observer.unobserve(entry.target);
            }
        })
    }, observerOptions);

    //Animacion terminal
    const terminalContainer = document.getElementById('terminal-container');
    const terminalContent = document.querySelector('.terminal-content');
    const commandSpan = document.querySelector('.command-text');

    if(terminalContainer && terminalContent && commandSpan) {
        const  commandText = "Apasionado por crear experiencias digitales con propósito, detalle y calidad. Cada línea de código es un paso hacia soluciones funcionales y visualmente impactantes.";
        let i = 0;
        const typeCommand = () => {
            if(i < commandText.length){
                commandSpan.textContent += commandText.charAt(i);
                i++;
                setTimeout(typeCommand, 50);
            }else{
                //Anadir cursor parpadeante cuando termine de escribir
                const cursor = document.createElement('span');
                cursor.className = 'inline-block w-2 h-5 bg-gray-900 dark:bg-white ml-1 animate-blink align-middle';
                terminalContent.appendChild(cursor);
            }
        };

        //Empezar a escribir despues de un tiempo
        setTimeout(typeCommand, 1000);
    }else{
        //Fallback a la estructura original de la terminal
        const terminal = document.querySelector('.terminal-body');
        if(terminal) {
            const commandText = terminal.querySelector('.command').textContent;
            terminal.querySelector('.command').textContent = '';

            let i = 0;
            const typeCommand = () => {
                if(i < commandText.length){
                    terminal.querySelector('.command').textContent += commandText.charAt(i);
                    i++;
                    setTimeout(typeCommand, 50);
                }else{
                    //Anadir cursor parpadeante cuando termine de escribir
                    terminal.querySelector('.command').insertAdjacentHTML('afterend', '<span class="animate-blink">_</span>');
                }
            };

            //Empezar a escribir despues de un tiempo
            setTimeout(typeCommand, 1000);
        }
    }

    // Slider de proyectos
    const sliderPrev = document.getElementById('sliderPrev');
    const sliderNext = document.getElementById('sliderNext');
    const projectsGroupsContainer = document.getElementById('projectsGroupsContainer');
    const projectsSlider = document.getElementById('projectsSlider');

    if (sliderPrev && sliderNext && projectsGroupsContainer && projectsSlider) {
        let currentGroup = 0; // Índice del grupo actual (0 = proyectos 1-3, 1 = proyectos 4-6)
        const projectGroups = projectsGroupsContainer.querySelectorAll('.projects-group');
        const totalGroups = projectGroups.length;
        
        // Función para actualizar qué grupo se muestra con animaciones
        function updateSlider(direction = 'next') {
            projectGroups.forEach((group, index) => {
                // Asegurar que todos los grupos tengan position absolute y estén preparados
                group.style.position = 'absolute';
                group.style.top = '0';
                group.style.left = '0';
                group.style.width = '100%';
                group.style.transition = 'opacity 0.5s ease-in-out, transform 0.5s ease-in-out';
                
                if (index === currentGroup) {
                    // Mostrar el grupo activo con animación
                    group.style.display = 'block';
                    group.style.zIndex = '2';
                    
                    // Preparar para animación de entrada
                    if (direction === 'next') {
                        group.style.transform = 'translateX(100%)';
                    } else {
                        group.style.transform = 'translateX(-100%)';
                    }
                    group.style.opacity = '0';
                    
                    // Forzar reflow para que la animación funcione
                    group.offsetHeight;
                    
                    // Aplicar animación de entrada
                    requestAnimationFrame(() => {
                        group.style.opacity = '1';
                        group.style.transform = 'translateX(0)';
                        group.classList.add('active');
                    });
                } else {
                    // Ocultar otros grupos con animación
                    if (group.classList.contains('active') && group.style.display !== 'none') {
                        // Si el grupo estaba visible, animarlo hacia afuera
                        group.style.zIndex = '1';
                        
                        if (direction === 'next') {
                            group.style.transform = 'translateX(-100%)';
                        } else {
                            group.style.transform = 'translateX(100%)';
                        }
                        group.style.opacity = '0';
                        
                        // Después de la animación, ocultarlo completamente
                        setTimeout(() => {
                            group.style.display = 'none';
                            group.classList.remove('active');
                            group.style.transition = '';
                        }, 500);
                    } else {
                        // Si no estaba visible, mantenerlo oculto
                        group.style.display = 'none';
                        group.classList.remove('active');
                        group.style.zIndex = '0';
                        group.style.transition = '';
                    }
                }
            });
            
            // Actualizar estado de los botones
            sliderPrev.disabled = currentGroup === 0;
            sliderNext.disabled = currentGroup >= totalGroups - 1;
        }

        // Navegar al siguiente grupo
        sliderNext.addEventListener('click', function() {
            if (currentGroup < totalGroups - 1) {
                currentGroup++;
                updateSlider('next');
            }
        });

        // Navegar al grupo anterior
        sliderPrev.addEventListener('click', function() {
            if (currentGroup > 0) {
                currentGroup--;
                updateSlider('prev');
            }
        });

        // Inicializar slider - configurar todos los grupos correctamente
        projectGroups.forEach((group, index) => {
            group.style.position = 'absolute';
            group.style.top = '0';
            group.style.left = '0';
            group.style.width = '100%';
            
            if (index === currentGroup) {
                group.style.display = 'block';
                group.style.opacity = '1';
                group.style.transform = 'translateX(0)';
                group.style.zIndex = '2';
                group.classList.add('active');
            } else {
                group.style.display = 'none';
                group.style.opacity = '0';
                group.style.zIndex = '0';
                group.classList.remove('active');
            }
        });
        
        // Actualizar estado de los botones
        sliderPrev.disabled = currentGroup === 0;
        sliderNext.disabled = currentGroup >= totalGroups - 1;
    }
});