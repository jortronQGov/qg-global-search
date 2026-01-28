import { html } from 'lit-html'
import { search_url } from '../utils/constants'

export function featuredResultsTemplate (exhibits: any[]) {
  return html`<h2>Featured results</h2>
    <div class="row row-cols-1 g4">
    ${exhibits.map((item, index) => {
        return html`
        <div class="col">
            <div class="card card-default default card-single-action">
                <div class="card-body">
                    <h3 class="card-title">
                        <a href="${search_url}${item.linkUrl}" class="stretched-link">${item.titleHtml}</a>
                    </h3>
                    <div class="card-text">
                        <div class="qg-search-results__results-list">
                            <p class="description">${item.descriptionHtml}</p>
                            <p class="qg-search-results__url">${item.displayUrl}</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        `
        }
    )}
    </div>
  `
}
