// 文档加载完成时间
document.addEventListener('DOMContentLoaded', function () {
    const headerWrapperEl = document.querySelector('.header-wrapper')
    const headerEl = document.querySelector('#header')
    for (let i = 0; i < headerWrapperEl.children.length; i++) {
        // 鼠标移入切换黑色主题
        headerWrapperEl.children[i].addEventListener('mouseenter', function () {
            headerEl.classList.add('header-black')
        })
    }
    // 鼠标移除切换白色主题
    headerEl.addEventListener('mouseleave', function () {
        if (document.documentElement.scrollTop > 0) return;
        headerEl.classList.remove('header-black')
    })

    // 页头-导航栏鼠标移入变更bar
    const headerNavEl = document.querySelector('.header-nav');
    const headerNavBarEl = headerNavEl.querySelector('.header-nav-bar');

    for (let i = 0; i < headerNavEl.children.length; i++) {

        if (headerNavEl.children[i].className.indexOf('header-nav-bar') !== -1) continue;


        headerNavEl.children[i].addEventListener('mouseenter', function () {
            headerNavBarEl.style.left = headerNavEl.children[i].offsetLeft + 'px';
            headerNavBarEl.style.width = headerNavEl.children[i].offsetWidth + 'px';
        })
    }

    headerNavEl.addEventListener('mouseleave', function () {
        headerNavBarEl.style.left = 0;
        headerNavBarEl.style.width = 0;
    })


    //页头导航栏弹出二级菜单图标hover事件
    const headerSubNavIconEl = document.querySelector('.header-sub-nav-icon')
    const headerSubNavSlideEl = document.querySelector('.header-sub-nav-right')
    for (let i = 0; i < headerSubNavIconEl.children.length; i++) {
        headerSubNavIconEl.children[i].addEventListener('mouseenter', function () {
            for (let j = 0; j < headerSubNavSlideEl.children.length; j++) {
                if (j === i) {
                    headerSubNavSlideEl.children[j].style.opacity = 1;
                } else {
                    headerSubNavSlideEl.children[j].style.opacity = 0;
                }
            }
        })
    }

    //搜索抽屉
    const headerSearchIconEl = document.querySelector('.header-right-search-icon')
    const headerSearchMoreEl = document.querySelector('.header-right-search-more')
    const headerSearchInputEl = document.querySelector('.header-input-text')
    headerSearchIconEl.addEventListener('click', function () {
        if (headerSearchMoreEl.style.height === '341px') {
            headerSearchLeave()
        } else {
            headerSearchMoreEl.style.height = '341px'
            headerSearchInputEl.focus({ preventScroll: true })
        }
    })
    headerSearchMoreEl.addEventListener('mouseleave', headerSearchLeave)
    function headerSearchLeave() {
        headerSearchMoreEl.style.height = '0'
    }



    // 滚动事件逻辑
    let prevScrollTop = 0;
    function scroll(e) {
        //主题切换
        if (document.documentElement.scrollTop > 0) {
            headerEl.classList.add('header-black')
        } else {
            headerEl.classList.remove('header-black')
        }
        //上下平移切换
        if (document.documentElement.scrollTop > prevScrollTop) {
            headerEl.style.transform = 'translateY(-100%)'
        } else if (document.documentElement.scrollTop < prevScrollTop) {
            headerEl.style.transform = 'translateY(0)'
        }
        prevScrollTop = document.documentElement.scrollTop


    }

    //滚动事件
    document.addEventListener('scroll', scroll)
    //首次加载默认触发一次
    scroll()

    initSwiper()

    initProductSwiper()

    new Backtop('#backtop')

    backtopToggle()
})

//初始化轮播图
function initSwiper() {
    const swiper = document.querySelector('.home-swiper')
    const swiperWrapper = document.querySelector('.home-swiper-wrapper')
    const swiperPagination = document.querySelector('.home-swiper-pagination')
    const swiperButtonPrev = document.querySelector('.home-swiper-button-prev')
    const swiperButtonNext = document.querySelector('.home-swiper-button-next')
    // 不获取屏幕宽度，获取轮播图容器的宽度
    const swiperWidth = swiper.getBoundingClientRect().width
    // 幻灯片集合
    const slides = Array.from(swiperWrapper.children)
    // 轮播图数量
    const swiperLength = slides.length
    // 最后一张幻灯片离左边的距离
    const lastSlideLeft = (swiperLength - 1) * -swiperWidth
    // 自动播放间隔ms
    const autoPlatDelay = 8000
    // 轮播持续时间
    const swiperWrapperDuration = 600
    // 拖动阈值
    const threshold = 100
    // 当前显示轮播图的下标，默认为第一张图的下标
    let activeIndex = 0
    // 上一张轮播图的下标，默认为当前显示的上一张图的下标
    let prveIndex = activeIndex
    // 当前x轴坐标，默认为0
    let activeTransalteX = 0
    // 上一次x轴坐标，默认为0
    let prevTranslateX = 0
    let offsetTranslateX = 0
    // 最后一次轮播图x轴坐标，默认为
    // 幻灯片自动播放定时器
    let autoPlayTimer = null
    // 幻灯片切换结束定时器
    let changeEndTimer = null
    // 幻灯片切换标记
    let changeFlag = false
    // 是否允许拖动标记；默认为false不允许
    let isDragging = false
    // 鼠标按下的x轴坐标，默认为0
    let startPageX = 0
    // 轮播图拖动动画ID
    let dragAnimationId = null


    /*初始化函数*/
    function initialization() {
        for (let i = 0; i < swiperLength; i++) {
            /* const swiperBullet = document.createElement('span')
            swiperBullet.classList.add('swiper-pagination-bullet') */
            // 幻灯片属性标记下标 给每张幻灯片添加自定义函数
            swiperWrapper.children[i].setAttribute('data-swiper-slide-index', i)
            // 给swiper-pagination分页器添加span.swiper-pagination-bullet
            const swiperBullet = document.createElement('span')
            swiperBullet.classList.add('home-swiper-pagination-bullet')

            // 分页属性标记下标，给分页器添加自定义属性
            swiperBullet.setAttribute('data-swiper-slide-pagination-bullet-index', i)

            // 第一张轮播图的宽度不需要过渡 第一张轮播点需要宽度
            if (i === activeIndex) swiperBullet.style.width = '120px'
            // 遍历8次
            swiperPagination.appendChild(swiperBullet)
        }

        // 给第一张轮播图添加active
        requestAnimationFrame(function () {
            swiperPagination.children[activeIndex].classList.add('home-swiper-pagination-bullet-active')
        })

        //自动轮播
        play()

        //下标检测，首次进入主动调用一次
        indexCheck()
    }

    // 封装函数 轮播轮播图
    function play() {
        if (autoPlayTimer) clearTimeout(autoPlayTimer)
        // 第一轮，prveIndex=0；activeIndex=1.每8秒结束后，prveIndex = activeIndex；activeIndex+1
        autoPlayTimer = setTimeout(function () {
            prveIndex = activeIndex
            activeIndex++
            // 下标检测
            indexCheck()
            // 根据下标来设定位置
            setPositonByIndex()
        }, autoPlatDelay)
    }

    // 封装函数 暂停轮播图
    function pause() {
        if (autoPlayTimer) clearInterval(autoPlayTimer)
    }

    // 封装函数 分页器导航
    function pagination(event) {
        if (changeFlag) return

        const clickEl = event.target
        const currentEl = event.currentTarget


        if (clickEl === currentEl) return

        const index = clickEl.getAttribute('data-swiper-slide-pagination-bullet-index')
        if (index == activeIndex) return

        pause()

        prveIndex = activeIndex
        activeIndex = parseInt(index)

        // 根据下标来设定位置
        setPositonByIndex()

    }

    // 封装函数 开始拖动
    function startDrag(event) {
        // 阻止浏览器默认事件
        event.preventDefault()
        // 停止轮播图播放
        pause()

        // 标记成允许拖动
        isDragging = true
        // 记录鼠标按下时的x轴坐标
        startPageX = event.pageX
        // 清空过渡
        swiperWrapper.style.transitionDuration = '0ms'
    }


    // 封装函数 拖动中
    function drag(event) {
        // 如果不允许拖动，直接终止程序
        if (!isDragging) return
        // 当前轮播图x轴大于0，代表左边拖到底了
        if (activeTransalteX > 0) {
            // 获取最后一个子元素 
            const lastChild = swiperWrapper.lastElementChild
            // 把最后一个子元素插入到第一个位置
            swiperWrapper.prepend(lastChild)
            // 记录下x轴需要偏移的距离，左边每拖到底一次都要往后移动一张图的宽度，所以用-=
            offsetTranslateX -= swiperWidth
        }
        // 当前轮播图x轴小于最后一个子元素距离左边距离的时候，代表右边拖到底了
        if (activeTransalteX < lastSlideLeft) {
            // 获取最后一个子元素 
            const firstChild = swiperWrapper.firstElementChild
            // 把最后一个子元素插入到第一个位置
            swiperWrapper.appendChild(firstChild)
            // 记录下x轴需要偏移的距离，左边每拖到底一次都要往后移动一张图的宽度，所以用-=
            offsetTranslateX += swiperWidth
        }


        // 拖动轮播图坐标=当前鼠标x轴坐标-鼠标按下时的x轴坐标+当前轮播图x轴坐标（prevTranslateX不包含拖动的距离）
        activeTransalteX = event.pageX - startPageX + prevTranslateX + offsetTranslateX
        // 使用js动画
        dragAnimationId = requestAnimationFrame(function () {
            swiperWrapper.style.transform = 'translateX(' + activeTransalteX + 'px)'
        })
    }

    // 封装函数 拖动结束
    function endDrag(event) {
        if (!isDragging) return

        // 拖动距离=最新拖动轮播图x轴坐标activeTransalteX-当前轮播图x轴坐标prevTranslateX
        const moveBy = activeTransalteX - prevTranslateX - offsetTranslateX
        // 拖动幻灯片数量
        const moveNum = Math.trunc(Math.abs(moveBy / swiperWidth)) + 1
        console.log(`moveBy是 ${moveBy}`);
        console.log(`swiperWidth是 ${swiperWidth}`);

        // 下一张条件：拖动距离小于负数阈值
        if (moveBy < -threshold) {
            // 记录下标
            prveIndex = activeIndex
            // 下标+1
            activeIndex += moveNum
        }
        // 上一张条件：拖动距离大于阈值
        if (moveBy > threshold) {
            // 记录下标
            prveIndex = activeIndex
            // 下标+1
            activeIndex -= moveNum
        }

        // 标记成不允许拖动
        isDragging = false
        // 重置x轴偏移距离
        offsetTranslateX = 0
        // 释放资源取消动画
        cancelAnimationFrame(dragAnimationId)
        // 开始轮播图播放
        setPositonByIndex()
    }

    // 封装函数 自动播放
    function autoPausePlat() {
        if (document.hidden) {
            pause()
            swiperPagination.children[activeIndex].style.transform = 'none'
            swiperPagination.children[activeIndex].style.width = '120px'
            swiperPagination.children[activeIndex].classList.remove('home-swiper-pagination-bullet-active')
        }
        else {
            play()
            swiperPagination.children[activeIndex].classList.add('home-swiper-pagination-bullet-active')
            swiperPagination.children[activeIndex].style.transform = ''
            swiperPagination.children[activeIndex].style.width = ''

        }
    }

    // 封装函数 上一张函数
    function prev() {
        if (changeFlag) return

        pause()

        prveIndex = activeIndex
        activeIndex--

        // 根据下标调整位置
        setPositonByIndex(true)
    }

    // 封装函数 下一张函数
    function next() {
        if (changeFlag) return

        pause()

        prveIndex = activeIndex
        activeIndex++

        // 根据下标调整位置
        setPositonByIndex()
    }

    // 封装函数 根据下标来设定位置
    function setPositonByIndex(isprev = false) { // 加个参数，是否上一页按钮触发的isprev，默认是false
        indexCheck()

        changeFlag = true

        // 在这里做边缘检测，最后一张图要切换到第一张时，先把第一张图放到最后，并且把x轴坐标改到前一张图的坐标，也就是倒数第二张图的坐标，改完后从倒数第二张图切换到最后一张图就有过渡了
        // 把x轴坐标改到前一张图的坐标，也就是倒数第二张图的坐标：不能让用户看到，所以不给过渡
        // 把当前x轴坐标小于等于最后一张图的距离父元素的距离时，代表当前就是播放到最后了
        // 当swiperLength等于8时，减1，算出最后一张图的距离


        // 进行判断，x轴为0时，把最后一个元素放在最前面
        // x轴是负数,activeTransalteX >= 0表示是最前面的图片
        if (isprev && activeTransalteX >= 0) {
            // x轴坐标往后移动一张图的距离
            activeTransalteX = -swiperWidth
            // 移除过渡
            swiperWrapper.style.transitionDuration = '0ms'
            swiperWrapper.style.transform = 'translateX(' + activeTransalteX + 'px)'
            // 获取最后一个元素：lastElementChild  获取父元素里面最后一个子元素
            const lastSlide = swiperWrapper.lastElementChild
            // 追加到最前面：prepend这个api把元素加到父元素的子元素最前面
            swiperWrapper.prepend(lastSlide)
        }
        if (activeTransalteX <= lastSlideLeft) {
            // 把x轴坐标设置到倒数第二个元素中
            activeTransalteX = lastSlideLeft + swiperWidth
            // 先移除过渡效果
            swiperWrapper.style.transitionDuration = '0ms'
            swiperWrapper.style.transform = 'translateX(' + activeTransalteX + 'px)'
            // 获取第一张图 firstElementChild
            const firstSlide = swiperWrapper.firstElementChild
            // 把第一张图追加到末尾
            swiperWrapper.appendChild(firstSlide)
        }

        // 获取需要播放的图片
        const activeSlide = document.querySelector('[data-swiper-slide-index="' + activeIndex + '"]')
        activeTransalteX = -activeSlide.offsetLeft
        prevTranslateX = activeTransalteX
        swiperWrapper.style.transitionDuration = swiperWrapperDuration + 'ms'
        swiperWrapper.style.transform = 'translateX(' + activeTransalteX + 'px)'

        // 等到下一张图片的时候，把上面设置的宽度清掉
        swiperPagination.children[prveIndex].style.width = ''
        swiperPagination.children[prveIndex].classList.remove('home-swiper-pagination-bullet-active')
        swiperPagination.children[activeIndex].classList.add('home-swiper-pagination-bullet-active')

        //延迟0.6s清空过渡持续时间
        if (changeEndTimer) clearTimeout(changeEndTimer)

        changeEndTimer = setTimeout(function () {
            swiperWrapper.style.transitionDuration = '0ms'
            // 切换幻灯片标记
            changeFlag = false
            // 播放下一张轮播图
            play()
        }, swiperWrapperDuration)
    }

    // 封装函数 下标检测 边缘判断
    function indexCheck() {
        // 下标大于轮播图数量，重置下标
        if (activeIndex >= swiperLength) activeIndex = activeIndex % swiperLength
        // 判断，如果小于0，那么设置为最后一张的下标
        if (activeIndex < 0) activeIndex = activeIndex % swiperLength + swiperLength
    }

    //初始化
    initialization()

    // 分页器点击事件
    swiperPagination.addEventListener('click', pagination)

    // 上一张点击事件
    swiperButtonPrev.addEventListener('click', prev)

    // 下一张点击事件
    swiperButtonNext.addEventListener('click', next)

    // 拖动事件
    swiperWrapper.addEventListener('mousedown', startDrag)
    document.addEventListener('mousemove', drag)
    document.addEventListener('mouseup', endDrag)

    // 轮播图自动暂停/播放
    document.addEventListener('VisibilityChange', autoPausePlat)




}

// 产品轮播图
function initProductSwiper() {
    const swiperEl = document.querySelector('.product-swiper')
    const wrapperEl = swiperEl.querySelector('.swiper-wrapper')
    let prevActiveIndex = 0


    new Swiper('.product-swiper', {
        loop: true,
        speed: 600,
        spaceBetween: 30,
        loopedSlides: 5,
        centeredSlides: true,
        watchOverflow: true,
        watchSlidesProgress: true,
        slideToClickedSlide: true,
        initialSlide: 0,
        touchStartPreventDefault: false,
        preventInteractionOnTransition: true,
        simulateTouch: false,
        touchReleaseOnEdges: true,
        shortSwipes: false,
        longSwipes: false,
        followFinger: false,

        autoPlay: {
            delay: 7000,
            disableOnInteraction:false,
            pauseOnMouseEnter:false
        },

        pagination: {
            el: '.swiper-slide-product-pagination',
            clickable: true,
        },

        navigation: {
            nextEl: '.swiper-slide-product-button-next',
            prevEl: '.swiper-slide-product-button-prev',
        },
        on: {
            slideChangeTransitionStart: function() {
                const prevSlideEl = wrapperEl.children[prevActiveIndex]
                const prevInfoEl = prevSlideEl.querySelector('.swiper-slide-product-info')
                prevInfoEl.classList.remove('swiper-slide-product-info-active')

                const slideEl = wrapperEl.children[this.activeIndex]
                const infoEl = slideEl.querySelector('.swiper-slide-product-info')
                infoEl.classList.add('swiper-slide-product-info-active')

                prevActiveIndex = this.activeIndex
            }
        }
    })
}


// 品牌故事弹出事件
window.addEventListener('scroll', function() {
    const BrandLeft = document.querySelector('.Brand-story-left')
    const BrandHeight = document.querySelector('#Brand').offsetHeight
    const brandScrollHeiht = BrandLeft.offsetTop - BrandHeight
    if (document.documentElement.scrollTop > brandScrollHeiht) {
            BrandLeft.style.transform = 'translateY(0)'
        }
})

// 品牌咨询弹出事件
window.addEventListener('scroll', function () {
    const Consult = document.querySelector('#Consult')
    const ConsultHeight = Consult.offsetHeight
    console.log(ConsultHeight);
    
    if (document.documentElement.scrollTop > ConsultHeight)  Consult.style.transform = 'translateY(0)'
})

// 回到顶部显示/隐藏
function backtopToggle() {
    const el = document.querySelector('#backtop')
    // 滚动逻辑
    function scroll( ) {
        if (document.documentElement.scrollTop > 150) {
            el.classList.add('active')
        } else {
            el.classList.remove('active')
        }
    }

    scroll()
    // 监听滚动事件
    document.addEventListener('scroll', scroll)
}


// 回到顶部
function Backtop(el) {
    this.el = document.querySelector(el)

    this.init()
}

// 回到顶部-初始化
Backtop.prototype.init = function() {
    this.click()
}

// 回到顶部-点击事件
Backtop.prototype.click = function () {
    this.el.addEventListener('click', function() {
        window.scrollTo({
            top: 0,
            behavior:"smooth"
        })
    })
}
