import styles from './site.module.css'

/** 영화가 끝나고 올라가는 이름처럼, 맡은 일과 이름을 가운데 선에 맞춰 적는다. */
export function Credits({ title, people }: { title: string; people: { role: string; name: string }[] }) {
  if (people.length === 0) return null
  return (
    <section className={styles.credits}>
      <h2 className="sr-only">{title}</h2>
      <dl>
        {people.map(({ role, name }, index) => (
          <div key={index}>
            <dt>{role}</dt>
            <dd>{name}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
