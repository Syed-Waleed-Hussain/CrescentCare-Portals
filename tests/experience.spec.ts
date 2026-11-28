import {expect,test,type Page} from '@playwright/test'

async function open(page:Page,role:string,route:string){
  await page.goto('/demo/'+role)
  await page.getByRole('button',{name:'Enter workspace'}).click()
  await page.goto('/portal/'+role+'/'+route)
}

test('HR demographic and coverage changes publish only after TPA review',async({page})=>{
  for(const kind of ['Correction','Coverage']){
    await open(page,'hr','employees/CC-M-1048')
    await page.getByLabel('Change type').selectOption(kind)
    if(kind==='Correction'){
      await page.getByLabel('Corrected name').fill('Ahmed Noor')
      await page.getByLabel('Corrected birth date').fill('1989-05-15')
    }else await page.getByLabel('Requested coverage').selectOption('Inactive')
    await page.getByRole('button',{name:'Save change draft'}).click()
    await expect(page.getByRole('status').filter({hasText:'Draft saved'})).toBeVisible()
    await page.goto('/portal/hr/enrollment')
    const link=page.getByRole('link',{name:new RegExp(kind+' · Ahmed')})
    const id=(await link.getAttribute('href'))!.split('/').at(-1)
    await link.click()
    await page.getByRole('button',{name:'Submitted',exact:true}).click()
    await open(page,'operations','enrollment/'+id)
    await page.getByRole('button',{name:'Under Review',exact:true}).click()
    await page.getByRole('button',{name:'Approved',exact:true}).click()
    await expect(page.getByText(kind==='Correction'?/^Before:/:'Active / essential → Inactive / essential')).toBeVisible()
  }
  await open(page,'member','card')
  await expect(page.getByRole('heading',{name:'Ahmed Noor'})).toBeVisible()
  await expect(page.locator('.my-health-card')).toContainText('Inactive')
})

test('member requests card reissue and sees versioned Pulse update',async({page})=>{
  await open(page,'member','card')
  await page.getByRole('button',{name:'Request card reissue'}).click()
  await expect(page.getByRole('status')).toContainText('submitted to TPA')
  await open(page,'operations','enrollment')
  await page.getByRole('link',{name:/Card reissue · Ahmed Khan/}).click()
  await page.getByRole('button',{name:'Under Review',exact:true}).click()
  await page.getByRole('button',{name:'Approved',exact:true}).click()
  await open(page,'member','pulse')
  await expect(page.getByRole('heading',{name:'Health card reissue complete'})).toBeVisible()
  await expect(page.getByRole('region',{name:'Since last login'})).toContainText('Health card reissue complete')
  await page.getByRole('link',{name:'Open updated card'}).first().click()
  await expect(page.getByText(/Card version 2/)).toBeVisible()
})

test('acknowledging an open receipt issue maintains briefing attention',async({page})=>{
  await open(page,'member','pulse')
  const issue=page.getByRole('article').filter({hasText:'A claim needs a receipt'})
  await issue.getByRole('button',{name:'Acknowledge'}).click()
  await expect(page.getByRole('heading',{name:'A few things need your attention'})).toBeVisible()
})

test('CEO guide opens the real case, resumes after role switch, restarts and exits',async({page})=>{
  await page.goto('/experience')
  await page.getByRole('button',{name:/Insurer escalation/}).click()
  await page.getByRole('button',{name:'Open guided step'}).click()
  await expect(page).toHaveURL('/portal/operations/claims/CLM-26002')
  await page.getByRole('button',{name:'Escalate to partner'}).click()
  await page.getByRole('link',{name:'Return to guided experience'}).click()
  await expect(page.getByRole('heading',{name:'Ask for clarification'})).toBeVisible()
  await page.getByRole('button',{name:'Restart walkthrough'}).click()
  await expect(page.getByRole('heading',{name:'Flag a claim for advisory review'})).toBeVisible()
  await page.getByRole('link',{name:'Exit to TPA Operations'}).click()
  await expect(page).toHaveURL('/portal/operations')
  await expect(page.getByRole('link',{name:'Return to guided experience'})).toHaveCount(0)
})

test('unconfigured facility cannot report cashless eligibility',async({page})=>{
  await open(page,'provider','')
  await page.locator('#facility-switch').selectOption('orbit-clinic')
  await page.goto('/portal/provider/eligibility')
  await page.getByRole('searchbox',{name:/Search Patient/}).fill('CC-M-1048')
  await expect(page.getByText('Facility relationship unconfigured',{exact:true})).toBeVisible()
  await expect(page.getByText('Eligible for Cashless Care',{exact:true})).toHaveCount(0)
})
for(const width of [375,768,1024,1440])for(const theme of ['light','dark'] as const){
  test('Experience layout '+width+' '+theme,async({page},info)=>{
    await page.setViewportSize({width,height:900})
    await page.emulateMedia({colorScheme:theme,reducedMotion:'reduce'})
    const errors:string[]=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.goto('/experience')
    await page.getByRole('button',{name:/Employee & family coverage/}).click()
    await expect(page.getByRole('progressbar')).toBeVisible()
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(width)
    await page.screenshot({path:info.outputPath('experience.png'),fullPage:true})
    expect(errors).toEqual([])
  })
}

