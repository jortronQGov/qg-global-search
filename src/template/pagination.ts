import { html, render } from 'lit-html'
import { Response } from '../types/funnelback-data'
import { ParamMap } from '../types/url-parameters'
import { mainTemplate } from './main'
import { urlParameterMap } from '../utils/urlParameter'
import { fetchData } from '../utils/fetchData'

export function paginationTemplate (response: Response, paramMap: ParamMap) {
  let timer: any
  const { resultPacket } = response
  const { totalMatching } = resultPacket.resultsSummary
  const paginationOnPage = 10
  const currUrlParameterMap = urlParameterMap()
  const numberOfPages: number = Math.ceil(totalMatching / paginationOnPage)
  const startRankVal: number = Math.floor(parseInt(String(currUrlParameterMap.startRank / 10)) / 10)

  const buildHref = `?query=${currUrlParameterMap.query}&collection=${currUrlParameterMap.collection}&profile=${currUrlParameterMap.profile}&second_profile=&scope=${currUrlParameterMap.scope}&label=`

  // determine pagination start value
  const paginationStartValue = function () {
    const slots = []

    // Always include the first page
    slots.push(1)

    // Add ellipsis if the current page is far from the first page
    if (currUrlParameterMap.activePage > 4) {
      slots.push('...')
    }

    // Add pages around the current page
    for (let i = Math.max(2, currUrlParameterMap.activePage - 1); i <= Math.min(numberOfPages - 1, currUrlParameterMap.activePage + 1); i++) {
      slots.push(i)
    }

    // Add ellipsis if the current page is far from the last page
    if (currUrlParameterMap.activePage < numberOfPages - 3) {
      slots.push('...')
    }

    // Always include the last page
    if (numberOfPages > 1) {
      slots.push(numberOfPages)
    }

    return slots
  }

  // determine pagination end value
  const paginationEndValue = function () {
    return Math.min(numberOfPages, currUrlParameterMap.activePage + 2)
  }

  const onPageClick = (e: any) => {
    e.preventDefault()
    clearTimeout(timer)
    document.querySelector('.qg-site-search__component')?.scrollIntoView({
      behavior: 'smooth'
    })
    if (e.target?.href) {
      timer = setTimeout(() => {
        history.pushState({}, '', e.target.href)
        fetchData(e.target?.href?.split('?')[1]).then(data => {
          render(mainTemplate(data?.response, currUrlParameterMap), document.getElementById('qg-search-results__container') as HTMLBodyElement)
        })
      })
    }
  }

  function range (start: number, end: number) {
    return Array(end - start + 1).fill(start).map((_, idx) => start + idx)
  }

  if (numberOfPages > 1) {
    return html`
    <nav aria-label="Pagination for search results">
      <ul class="pagination">
          ${currUrlParameterMap.startRank > 1 ? html`<li class="page-item previous">
              <a class="page-link" @click="${onPageClick}" href="${buildHref}&page=${currUrlParameterMap.activePage - 1}&start_rank=${currUrlParameterMap.startRank - 10}" aria-label="Previous page">
                  <span>Previous</span>
              </a>
          </li>` : ''}
          ${paginationStartValue().map(i => {
            if (i === '...') {
              return html`<li class="page-item more"><span></span></li>`
            }
            const addParam = buildHref + `&page=${i}&start_rank=${(paginationOnPage * (i - 1)) + 1}`
            const determineActivePage = currUrlParameterMap.activePage === i ? 'active' : ''
            return html`<li class="page-item ${determineActivePage}"><a class="page-link" @click="${onPageClick}" href=${addParam}>${i}</a></li>`
          })}
          ${numberOfPages > currUrlParameterMap.activePage ? html`<li class="page-item next">
              <a class="page-link" @click="${onPageClick}" href="${buildHref}&page=${currUrlParameterMap.activePage + 1}&start_rank=${currUrlParameterMap.startRank + 10}" aria-label="Next page">
                  <span>Next</span>
              </a>
          </li>` : ''}
      </ul>
    </nav>
    `
  }
}
