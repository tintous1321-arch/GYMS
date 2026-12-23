// Solo se usa en el navegador. Los modelos se cargan desde jsDelivr.
const MODELS = 'https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.15/model'

async function load() {
  const api = await import('@vladmandic/face-api/dist/face-api.esm.js')
  await Promise.all([
    api.nets.tinyFaceDetector.loadFromUri(MODELS),
    api.nets.faceLandmark68Net.loadFromUri(MODELS),
    api.nets.faceRecognitionNet.loadFromUri(MODELS),
  ])
  return api
}

let ready: ReturnType<typeof load> | undefined

// 128 números que describen el rostro, o null si no hay ninguno
export async function readFace(video: HTMLVideoElement): Promise<number[] | null> {
  ready ??= load().catch((e) => { ready = undefined; throw e })
  const api = await ready
  const found = await api
    .detectSingleFace(video, new api.TinyFaceDetectorOptions({ scoreThreshold: 0.6 }))
    .withFaceLandmarks()
    .withFaceDescriptor()
  return found ? Array.from(found.descriptor) : null
}