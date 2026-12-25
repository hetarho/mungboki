import { Artwork } from '../../ui/Artwork.tsx'
import styles from './Dog.module.css'

type PhotoFieldProps = {
  photoDataUrl: string | undefined
  disabled: boolean
  onPick: (photo: Blob) => void
}

export function PhotoField({ photoDataUrl, disabled, onPick }: PhotoFieldProps) {
  return (
    <div className={styles.photoField}>
      {photoDataUrl ? (
        <img className={styles.photo} src={photoDataUrl} alt="강아지 사진" />
      ) : (
        <div className={`${styles.photo} ${styles.photoArtwork}`}>
          <Artwork name="dogAvatar" label="강아지 그림" />
        </div>
      )}
      <label className={styles.photoButton}>
        {photoDataUrl ? '사진 바꾸기' : '사진 고르기'}
        <input
          className={styles.fileInput}
          type="file"
          accept="image/*"
          disabled={disabled}
          onChange={(event) => {
            const photo = event.target.files?.[0]
            // Cleared so that picking the same file again is noticed.
            event.target.value = ''
            if (photo) onPick(photo)
          }}
        />
      </label>
    </div>
  )
}
