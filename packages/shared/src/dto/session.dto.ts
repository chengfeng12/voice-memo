import { IsOptional, IsString, IsIn, Min, Max } from 'class-validator'
import { Type } from 'class-transformer'

export class CreateSessionDto {
  @IsOptional()
  @IsString()
  @IsIn(['zh-CN', 'en-US', 'ja-JP', 'ko-KR'])
  sourceLang?: string = 'zh-CN'

  @IsOptional()
  @IsString()
  @IsIn(['en-US', 'zh-CN', 'ja-JP', 'ko-KR', 'fr-FR', 'de-DE', 'es-ES'])
  targetLang?: string = 'en-US'
}

export class ListSessionsQuery {
  @IsOptional()
  @Type(() => Number)
  @Min(1)
  page?: number = 1

  @IsOptional()
  @Type(() => Number)
  @Min(1)
  @Max(100)
  pageSize?: number = 20

  @IsOptional()
  @IsString()
  keyword?: string

  @IsOptional()
  @IsString()
  @IsIn(['created_at', 'updated_at', 'sentence_count', 'duration_ms'])
  sortBy?: string = 'created_at'

  @IsOptional()
  @IsString()
  @IsIn(['asc', 'desc'])
  sortOrder?: string = 'desc'
}

export class ListUtterancesQuery {
  @IsOptional()
  @Type(() => Number)
  @Min(1)
  page?: number = 1

  @IsOptional()
  @Type(() => Number)
  @Min(1)
  @Max(100)
  pageSize?: number = 50
}

export class ExportQuery {
  @IsString()
  @IsIn(['txt', 'md', 'bilingual'])
  fmt!: string
}
