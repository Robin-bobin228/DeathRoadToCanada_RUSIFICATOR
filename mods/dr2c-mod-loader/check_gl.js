// check_gl.js — проверка GL_MAX_TEXTURE_SIZE и GL_MAX_TEXTURE_IMAGE_UNITS
// Ничего не ломает, просто выводит информацию в консоль Frida.

function _checkGL() {
    try {
        // Ищем glGetIntegerv в глобальных экспортах (OpenGL32.dll / libGL / etc.)
        let glGetIntegervPtr = null;
        try {
            glGetIntegervPtr = Module.getGlobalExportByName('glGetIntegerv');
        } catch (e) {
            // На Windows иногда нужно явно взять из opengl32.dll
            try {
                const opengl = Process.getModuleByName('opengl32.dll');
                glGetIntegervPtr = opengl.getExportByName('glGetIntegerv');
            } catch (e2) {}
        }

        if (!glGetIntegervPtr) {
            console.log('[checkGL] glGetIntegerv не найден. Возможно, OpenGL ещё не инициализирован.');
            return;
        }

        const glGetIntegerv = new NativeFunction(glGetIntegervPtr, 'void', ['uint', 'pointer']);
        const buf = Memory.alloc(16);

        const consts = {
            'GL_MAX_TEXTURE_SIZE':          0x0D33, // обычно 4096 / 8192 / 16384
            'GL_MAX_TEXTURE_IMAGE_UNITS':   0x8872,
            'GL_MAX_RENDERBUFFER_SIZE':     0x84E8,
            'GL_MAX_VIEWPORT_DIMS (x,y)':   0x0D3A, // 2 int
            'GL_MAX_VERTEX_ATTRIBS':        0x8869,
        };

        console.log('========== GL LIMITS ==========');
        for (const [name, key] of Object.entries(consts)) {
            buf.writeU32(0);
            glGetIntegerv(key, buf);
            if (name === 'GL_MAX_VIEWPORT_DIMS (x,y)') {
                console.log(`  ${name} = ${buf.readU32()} x ${buf.add(4).readU32()}`);
            } else {
                console.log(`  ${name} = ${buf.readU32()}`);
            }
        }
        console.log('===============================');

        const maxTex = buf.readU32(); // не сбрасывается, но нам нужно снова:
        glGetIntegerv(0x0D33, buf);
        const maxTextureSize = buf.readU32();

        if (maxTextureSize >= 12288) {
            console.log('[checkGL] ✅ Ваша система поддерживает 12288×12288 и больше.');
        } else if (maxTextureSize >= 8192) {
            console.log(`[checkGL] ⚠️ Максимум ${maxTextureSize}×${maxTextureSize}. 12288 не влезет, используйте 8192 или 4096.`);
        } else if (maxTextureSize >= 4096) {
            console.log(`[checkGL] ⚠️ Максимум ${maxTextureSize}×${maxTextureSize}. Используйте 4096×4096 (GLYPH_SIZE = 16).`);
        } else {
            console.log(`[checkGL] ❌ Максимум ${maxTextureSize}×${maxTextureSize}. Слишком маленький, придётся вернуться к 3072 или 2048.`);
        }

    } catch (e) {
        console.log('[checkGL] Ошибка: ' + e.message);
    }
}

// Запускаем сразу, но если OpenGL ещё не инициализирован — повторим через 3 сек.
setTimeout(_checkGL, 100);
setTimeout(_checkGL, 3000);