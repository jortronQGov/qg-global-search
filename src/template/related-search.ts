import { html, render } from 'lit-html'
import { urlParameterMap } from '../utils/urlParameter'
import { fetchData } from '../utils/fetchData'
import { mainTemplate } from './main'
import { noResultsTemplate } from './no-results'
import { RelatedSearchClick } from '../types/clickEvents'

export function relatedResultsTemplate (contextualNavigation: { categories: any; }) {
  const onRelatedSearchClick = (e: RelatedSearchClick) => {
    e.preventDefault()
    const clickedHref = e.target.href
    const clickedVal = e.target.textContent
    const currUrlParameterMap = urlParameterMap();
    (document.querySelector('.qg-site-search__component .qg-search-site__input') as HTMLInputElement).value = clickedVal

    // push in the history stack
    history.pushState({}, '', `${clickedHref}`)

    // fetch the results
    fetchData(clickedHref).then(data => {
      const contextualNavigation = data?.response?.resultPacket?.contextualNavigation
      const totalMatching = data?.response?.resultPacket?.resultsSummary?.totalMatching
      if (totalMatching > 0) {
        render(mainTemplate(data?.response, currUrlParameterMap), document.getElementById('qg-search-results__container') as HTMLBodyElement)
        render(relatedResultsTemplate(contextualNavigation), document.getElementById('related-search__container')!)
      } else {
        render(noResultsTemplate('No results found'), document.getElementById('qg-search-results__container')!)
        render('', document.getElementById('related-search__container')!)
      }
    })
  }

  if (contextualNavigation) {
    const { categories } = contextualNavigation
    for (let i = 0; i < categories.length; i++) {
      if (categories[i]?.name === 'topic') {
        return html`
          <h2 class="h4 mt-0 pb-2 border-bottom">Related search</h2>
          <div id="related-search__tags">
            <section class="related-search__tags">
              <div class="tag-list">
                ${categories[i]?.clusters.map((item: any) =>
                  html`<span class="tag-item tag-link tag-large"><a @click="${(e: RelatedSearchClick) => onRelatedSearchClick(e)}" href="${item.href}&start_rank=1">${item.query}</a></span>`
              )}
              </div>
            </section>
          </div>
        `
      }
    }
  }
}
