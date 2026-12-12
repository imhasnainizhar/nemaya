import { enterBuildMode } from '../actions'

export default function EnterBuildMode() {
  return (
    <main className="b-enter">
      <form action={enterBuildMode} className="b-enter__card">
        <h1>Build mode</h1>
        <p>Edit sections and site settings on the live page. Changes stay as a draft until you publish.</p>
        <button type="submit" className="b-publish">
          Open build mode
        </button>
      </form>
    </main>
  )
}
