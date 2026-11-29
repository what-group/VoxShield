class PcmCapture extends AudioWorkletProcessor {
  chunks = []
  size = 0

  process(inputs) {
    const channel = inputs[0]?.[0]
    if (!channel) return true
    this.chunks.push(channel.slice())
    this.size += channel.length
    if (this.size >= sampleRate / 20) {
      const joined = new Float32Array(this.size)
      this.chunks.reduce((offset, chunk) => {
        joined.set(chunk, offset)
        return offset + chunk.length
      }, 0)
      this.port.postMessage(joined, [joined.buffer])
      this.chunks = []
      this.size = 0
    }
    return true
  }
}

registerProcessor("pcm-capture", PcmCapture)
