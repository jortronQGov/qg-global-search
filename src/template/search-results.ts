import { search_url } from '../utils/constants'
import { html } from 'lit-html'
import { formatNumber, formatSize, formatDate } from '../utils/formatContent'

export function searchResultsTemplate(resultPacket: { query: any; resultsSummary: any; results: Array<any> }) {
  const { currStart, currEnd, totalMatching } = resultPacket?.resultsSummary
  const searchTerm = resultPacket?.query
  const customizeTitle = (title: string) => title.replace('| Queensland Government', '')

  return html`<div id="qg-search-results" class="pt-40 pt-lg-64">
        <h2>Search results for '${searchTerm}'</h2>
        <div class="mb-24">Showing results ${currStart} - ${currEnd} of ${formatNumber(totalMatching)}</div>
        <ul class="list-group list-unstyled">
            ${resultPacket.results.map((result: any) => html`
                <li class="pt-24 mb-24 mt-0 border-top border-grey">
                    <h3 class="mb-8">
                        <a href="${search_url}${result.clickTrackingUrl}">${customizeTitle(result.title)}</a>
                    </h3>
                    <ul class="list-group list-unstyled">
                        ${result.date ? html`<li class="mb-2 text-dark-grey-muted small">${formatDate(result.date)}</li>` : ''}
                        ${Array.isArray(result.listMetadata.c) ? html`<li class="description mb-2">${result.listMetadata.c[0]}</li>` : Array.isArray(result.listMetadata.C) ? html`<li class="description mb-2">${result.listMetadata.C[0]}</li>` : ''}
                        <li class="text-dark-grey-muted small text-break">
                            <span class="meta">${result.indexUrl}</span>
                            ${result.fileSize ? html`<span>&nbsp;-&nbsp;${formatSize(result.fileSize)}</span>` : ''}
                        </li>
                    </ul>
                </li>`
            )}
        </ul>
    </div>
  `
}
