import { Project, User, WithTimestampsAndStringId } from '@n8n/db';
import { Column, Entity, Index, JoinColumn, ManyToOne } from '@n8n/typeorm';

@Entity()
@Index(['name', 'projectId'], { unique: true })
export class Document extends WithTimestampsAndStringId {
	constructor() {
		super();
	}

	@Column()
	name: string;

	@Column({ type: 'text' })
	content: string;

	@Column({ default: 'text/plain' })
	mimeType: string;

	@ManyToOne(() => Project)
	@JoinColumn({ name: 'projectId' })
	project: Project;

	@Column()
	projectId: string;

	@ManyToOne(() => User)
	@JoinColumn({ name: 'ownerId' })
	owner: User;

	@Column()
	ownerId: string;
}
