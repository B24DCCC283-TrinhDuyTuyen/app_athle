import './PeopleList.css'

export interface PersonItem {
  id: number
  name: string
  meta: string
}

// Lấy chữ cái đầu của hai từ cuối trong tên. Ví dụ "Duy Tuyên Trịnh" thành "TT"
function initials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((word) => word[0])
    .join('')
    .toUpperCase()
}

// Danh sách người dùng: avatar chữ cái đầu, tên và dòng mô tả
export default function PeopleList({
  items,
  emptyText,
}: {
  items: PersonItem[]
  emptyText: string
}) {
  if (items.length === 0) {
    return <p className="people-empty">{emptyText}</p>
  }

  return (
    <ul className="people-list">
      {items.map((item) => (
        <li key={item.id} className="people-row">
          <span className="people-row__avatar" aria-hidden="true">
            {initials(item.name)}
          </span>
          <div className="people-row__info">
            <span className="people-row__name">{item.name}</span>
            <span className="people-row__meta">{item.meta}</span>
          </div>
        </li>
      ))}
    </ul>
  )
}
