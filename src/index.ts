/*
 * 受信機内蔵音 TR-B14 第二分冊 第三編 第2部 3.3.5
 * 0: 速報チャイム1
 * 1: 速報チャイム2
 * 2: 速報チャイム3
 * 3: 速報チャイム4
 * 4: 速報チャイム5
 * 5: ボタン操作音1
 * 6: ボタン操作音2
 * 7: ボタン操作音3
 * 8: ボタン操作音4
 * 9: ボタン操作音5
 * 10:ボタン操作音6
 * 11:ボタン操作音7
 * 12:ボタン操作音8
 * 13:アラート音
 * 14:
 * 15:
**/

import { romsoundData } from "./data";
export { romsoundData } from "./data";

export function resolveRomSoundUrl(value: unknown): string | null {
    const match = /^romsound:\/\/(\d+)$/i.exec(String(value ?? ""));
    const data = match ? romsoundData[Number(match[1])] : undefined;
    return data ?? null;
}

function playBuffer(destination: AudioNode, buf: Float32Array<ArrayBuffer>, sampleRate: number, trackSource?: (source: AudioBufferSourceNode) => void) {
    const buffer = destination.context.createBuffer(1, buf.length, sampleRate)
    buffer.copyToChannel(buf, 0)
    const source = destination.context.createBufferSource();
    source.buffer = buffer;
    source.connect(destination);
    trackSource?.(source);
    source.start(0);
}

const romSoundCache = new Map<number, { buffer: Float32Array<ArrayBuffer>, sampleRate: number }>();

export async function playRomSoundAsync(soundId: number, destination: AudioNode, trackSource?: (source: AudioBufferSourceNode) => void): Promise<void> {
    const data = romsoundData[soundId];
    if (data == null) throw new RangeError(`Unknown ROM sound ${soundId}`);
    let cache = romSoundCache.get(soundId);
    if (cache == null) {
        const binary = atob(data.slice(data.indexOf(",") + 1));
        const audioBuffer = await destination.context.decodeAudioData(Uint8Array.from(binary, c => c.charCodeAt(0)).buffer);
        cache = { buffer: audioBuffer.getChannelData(0), sampleRate: audioBuffer.sampleRate };
        romSoundCache.set(soundId, cache);
    }
    playBuffer(destination, cache.buffer, cache.sampleRate, trackSource);
}

export function playRomSound(soundId: number, destination: AudioNode, trackSource?: (source: AudioBufferSourceNode) => void): boolean {
    let cache = romSoundCache.get(soundId);
    if (cache == null) {
        const data = romsoundData[soundId];
        // 受信機に搭載していない音声は再生失敗として通知する
        if (data == null) {
            return false;
        }
        const binary = atob(data.slice(data.indexOf(",") + 1));
        const buffer = Uint8Array.from(binary, c => c.charCodeAt(0)).buffer;
        destination.context.decodeAudioData(buffer).then((audioBuffer) => {
            const cache = { buffer: audioBuffer.getChannelData(0), sampleRate: audioBuffer.sampleRate };
            romSoundCache.set(soundId, cache);
            playBuffer(destination, cache.buffer, cache.sampleRate, trackSource);
        });
        return true;
    }
    playBuffer(destination, cache.buffer, cache.sampleRate, trackSource);
    return true;
}
